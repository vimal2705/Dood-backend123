const mongoose = require("mongoose");
const Reel = require("../models/Reel");
const Quote = require("../models/Quote");
const Dream = require("../models/Dream");
const FeedLike = require("../models/FeedLike");
const FeedComment = require("../models/FeedComment");
const { isQuoteId } = require("../utils/motivateQuotes");
const { statsFor, keyOf } = require("../utils/feedStats");

const MAX_COMMENTS = 80;

const parseTarget = async (type, id) => {
  const targetType = String(type || "");
  const targetId = String(id || "").trim();
  if (targetType === "quote") {
    if (isQuoteId(targetId)) return { targetType, targetId };
    if (!mongoose.Types.ObjectId.isValid(targetId)) return null;
    const quote = await Quote.findById(targetId).select("_id");
    if (!quote) return null;
    return { targetType, targetId: String(quote._id) };
  }
  if (targetType === "reel") {
    if (!mongoose.Types.ObjectId.isValid(targetId)) return null;
    const reel = await Reel.findById(targetId).select("_id");
    if (!reel) return null;
    return { targetType, targetId: String(reel._id) };
  }
  if (targetType === "dream") {
    if (!mongoose.Types.ObjectId.isValid(targetId)) return null;
    const dream = await Dream.findOne({ _id: targetId, visibility: "public" }).select("_id");
    if (!dream) return null;
    return { targetType, targetId: String(dream._id) };
  }
  return null;
};

const serializeComment = (comment, viewerId) => {
  const user = comment.userId && typeof comment.userId === "object" ? comment.userId : null;
  return {
    id: String(comment._id),
    text: comment.text,
    authorName: user?.name || "",
    authorUsername: user?.username || "",
    mine: String(user?._id || comment.userId) === String(viewerId),
    createdAt: comment.createdAt,
  };
};

exports.getStats = async (req, res) => {
  try {
    const raw = String(req.query.targets || "");
    const targets = raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 80)
      .map((part) => {
        const splitAt = part.indexOf(":");
        if (splitAt < 1) return null;
        return {
          targetType: part.slice(0, splitAt),
          targetId: part.slice(splitAt + 1),
        };
      })
      .filter(Boolean);

    const valid = [];
    for (const item of targets) {
      const parsed = await parseTarget(item.targetType, item.targetId);
      if (parsed) valid.push(parsed);
    }

    const stats = await statsFor(valid, req.user.id);
    return res.json({ success: true, stats });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not load reactions" });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const target = await parseTarget(req.params.type, req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const existing = await FeedLike.findOne({
      userId: req.user.id,
      targetType: target.targetType,
      targetId: target.targetId,
    });

    if (existing) {
      await existing.deleteOne();
    } else {
      try {
        await FeedLike.create({
          userId: req.user.id,
          targetType: target.targetType,
          targetId: target.targetId,
        });
      } catch (error) {
        if (error?.code !== 11000) throw error;
      }
    }

    const stats = await statsFor([target], req.user.id);
    return res.json({
      success: true,
      ...stats[keyOf(target.targetType, target.targetId)],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not update like" });
  }
};

exports.listComments = async (req, res) => {
  try {
    if (String(req.params.type || "") === "dream") {
      return res.status(400).json({ success: false, message: "Dreams take likes only" });
    }
    const target = await parseTarget(req.params.type, req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const comments = await FeedComment.find({
      targetType: target.targetType,
      targetId: target.targetId,
    })
      .sort({ createdAt: -1 })
      .limit(MAX_COMMENTS)
      .populate("userId", "name username");

    return res.json({
      success: true,
      comments: comments.map((comment) => serializeComment(comment, req.user.id)),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not load comments" });
  }
};

exports.createComment = async (req, res) => {
  try {
    if (String(req.params.type || "") === "dream") {
      return res.status(400).json({ success: false, message: "Dreams take likes only" });
    }
    const target = await parseTarget(req.params.type, req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const text = String(req.body?.text || "").trim();
    if (!text) {
      return res.status(400).json({ success: false, message: "Write a comment first" });
    }
    if (text.length > 280) {
      return res.status(400).json({ success: false, message: "Keep the comment under 280 characters" });
    }

    const comment = await FeedComment.create({
      userId: req.user.id,
      targetType: target.targetType,
      targetId: target.targetId,
      text,
    });
    await comment.populate("userId", "name username");

    const stats = await statsFor([target], req.user.id);
    return res.status(201).json({
      success: true,
      comment: serializeComment(comment, req.user.id),
      commentCount: stats[keyOf(target.targetType, target.targetId)].commentCount,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not add comment" });
  }
};
