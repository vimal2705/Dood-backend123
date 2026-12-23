const crypto = require("crypto");
const { validationResult } = require("express-validator");
const Reel = require("../models/Reel");
const { parseReelUrl } = require("../utils/reelUrl");
const { deleteByUrls, putObject } = require("../utils/r2");
const { downloadVideo, extensionFor, looksLikeVideoUrl } = require("../utils/reelFile");
const { recordEvent } = require("../utils/analytics");
const FeedLike = require("../models/FeedLike");
const FeedComment = require("../models/FeedComment");
const { statsFor, keyOf } = require("../utils/feedStats");

const authorOf = (reel) => {
  const user = reel.userId && typeof reel.userId === "object" ? reel.userId : null;
  return {
    authorName: user?.name || "",
    authorUsername: user?.username || "",
  };
};

const MAX_REELS = 40;

const storedReel = (publicUrl, contentType) => ({
  platform: "file",
  url: publicUrl,
  embedUrl: publicUrl,
  thumbnailUrl: "",
  externalId: "",
  contentType: contentType || "video/mp4",
});

const ensureRoom = async userId => {
  const count = await Reel.countDocuments({ userId });
  if (count >= MAX_REELS) {
    const error = new Error("You can add 40 reels. Remove one of yours to add another.");
    error.status = 400;
    throw error;
  }
};

const saveStoredVideo = async (userId, { buffer, contentType, extension }) => {
  await ensureRoom(userId);
  const key = `reels/${userId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const publicUrl = await putObject({
    key,
    body: buffer,
    contentType,
  });
  const existing = await Reel.findOne({ url: publicUrl });
  if (existing) return existing;
  return Reel.create({ userId, ...storedReel(publicUrl, contentType) });
};

const serialize = (reel, viewerId, stats = {}) => {
  const ownerId = reel.userId && typeof reel.userId === "object" ? reel.userId._id : reel.userId;
  return {
    id: String(reel._id),
    platform: reel.platform,
    url: reel.url,
    embedUrl: reel.embedUrl || "",
    thumbnailUrl: reel.thumbnailUrl || "",
    externalId: reel.externalId || "",
    contentType: reel.contentType || "",
    mine: String(ownerId) === String(viewerId),
    createdAt: reel.createdAt,
    ...authorOf(reel),
    likeCount: stats.likeCount || 0,
    liked: Boolean(stats.liked),
    commentCount: stats.commentCount || 0,
  };
};

const withAuthor = async (reel) => {
  if (!reel) return reel;
  if (!reel.populated("userId")) {
    await reel.populate("userId", "name username");
  }
  return reel;
};

exports.listReels = async (req, res) => {
  try {
      const mine = String(req.query.mine || '') === '1';
      const reels = await Reel.find(mine ? { userId: req.user.id } : {})
        .populate("userId", "name username")
        .sort({ createdAt: -1 })
        .limit(mine ? MAX_REELS : 80);
      const stats = await statsFor(
        reels.map((reel) => ({ targetType: "reel", targetId: String(reel._id) })),
        req.user.id,
      );
    return res.json({
      success: true,
      reels: reels.map((reel) =>
        serialize(reel, req.user.id, stats[keyOf("reel", String(reel._id))]),
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not load reels" });
  }
};

exports.createReel = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const parsed = parseReelUrl(req.body.url);
    if (!parsed) {
      return res.status(400).json({
        success: false,
        message: "Paste an Instagram reel, a YouTube Short, or a video link.",
      });
    }

    if (looksLikeVideoUrl(parsed.url)) {
      const file = await downloadVideo(parsed.url);
      const reel = await withAuthor(await saveStoredVideo(req.user.id, file));
      recordEvent(req.user.id, "reel_save");
      return res.status(201).json({ success: true, reel: serialize(reel, req.user.id) });
    }

    const existing = await Reel.findOne({ url: parsed.url });
    if (existing) {
      return res.json({
        success: true,
        reel: serialize(await withAuthor(existing), req.user.id),
      });
    }

    await ensureRoom(req.user.id);
    const reel = await withAuthor(await Reel.create({ userId: req.user.id, ...parsed }));
    recordEvent(req.user.id, "reel_save");
    return res.status(201).json({ success: true, reel: serialize(reel, req.user.id) });
  } catch (error) {
    if (error?.code === 11000) {
      const parsed = parseReelUrl(req.body.url);
      const existing = parsed ? await Reel.findOne({ url: parsed.url }) : null;
      if (existing) {
        return res.json({
          success: true,
          reel: serialize(await withAuthor(existing), req.user.id),
        });
      }
    }
    console.error(error);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not save reel",
    });
  }
};

exports.uploadReelFile = async (req, res) => {
  try {
    if (!req.file?.buffer) {
      return res.status(400).json({
        success: false,
        message: "Choose a video first",
      });
    }

    const contentType = String(req.file.mimetype || "video/mp4").split(";")[0];
    const reel = await saveStoredVideo(req.user.id, {
      buffer: req.file.buffer,
      contentType: contentType.startsWith("video/") ? contentType : "video/mp4",
      extension: extensionFor(contentType, req.file.originalname),
    });
    recordEvent(req.user.id, "reel_save");
    return res.status(201).json({
      success: true,
      reel: serialize(await withAuthor(reel), req.user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not upload video",
    });
  }
};

exports.deleteReel = async (req, res) => {
  try {
    const reel = await Reel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!reel) {
      return res.status(404).json({ success: false, message: "Reel not found" });
    }
    const targetId = String(reel._id);
    await Promise.all([
      deleteByUrls([reel.url]),
      FeedLike.deleteMany({ targetType: "reel", targetId }),
      FeedComment.deleteMany({ targetType: "reel", targetId }),
    ]);
    return res.json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not remove reel" });
  }
};
