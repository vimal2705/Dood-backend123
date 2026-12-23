const Quote = require("../models/Quote");
const FeedLike = require("../models/FeedLike");
const FeedComment = require("../models/FeedComment");
const { statsFor, keyOf } = require("../utils/feedStats");

const MAX_QUOTES = 40;
const MAX_LIST = 60;

const authorOf = (quote) => {
  const user = quote.userId && typeof quote.userId === "object" ? quote.userId : null;
  return {
    authorName: user?.name || "",
    authorUsername: user?.username || "",
  };
};

const serialize = (quote, viewerId, stats = {}) => {
  const ownerId = quote.userId && typeof quote.userId === "object" ? quote.userId._id : quote.userId;
  const author = authorOf(quote);
  return {
    id: String(quote._id),
    line: quote.line,
    by: quote.by || author.authorName || author.authorUsername || "Dood",
    mine: String(ownerId) === String(viewerId),
    createdAt: quote.createdAt,
    ...author,
    likeCount: stats.likeCount || 0,
    liked: Boolean(stats.liked),
    commentCount: stats.commentCount || 0,
  };
};

exports.listQuotes = async (req, res) => {
  try {
    const mine = String(req.query.mine || "") === "1";
    const quotes = await Quote.find(mine ? { userId: req.user.id } : {})
      .populate("userId", "name username")
      .sort({ createdAt: -1 })
      .limit(mine ? MAX_QUOTES : MAX_LIST);
    const stats = await statsFor(
      quotes.map((quote) => ({ targetType: "quote", targetId: String(quote._id) })),
      req.user.id,
    );
    return res.json({
      success: true,
      quotes: quotes.map((quote) =>
        serialize(quote, req.user.id, stats[keyOf("quote", String(quote._id))]),
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not load quotes" });
  }
};

exports.createQuote = async (req, res) => {
  try {
    const line = String(req.body?.line || "").trim();
    const by = String(req.body?.by || "").trim();
    if (!line) {
      return res.status(400).json({ success: false, message: "Write a quote or thought first" });
    }
    if (line.length > 220) {
      return res.status(400).json({ success: false, message: "Keep it under 220 characters" });
    }
    if (by.length > 80) {
      return res.status(400).json({ success: false, message: "Keep the name under 80 characters" });
    }

    const count = await Quote.countDocuments({ userId: req.user.id });
    if (count >= MAX_QUOTES) {
      return res.status(400).json({
        success: false,
        message: "You can add 40 quotes. Remove one of yours to add another.",
      });
    }

    const quote = await Quote.create({
      userId: req.user.id,
      line,
      by,
    });
    await quote.populate("userId", "name username");
    return res.status(201).json({
      success: true,
      quote: serialize(quote, req.user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not save quote" });
  }
};

exports.deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!quote) {
      return res.status(404).json({ success: false, message: "Quote not found" });
    }
    const targetId = String(quote._id);
    await Promise.all([
      FeedLike.deleteMany({ targetType: "quote", targetId }),
      FeedComment.deleteMany({ targetType: "quote", targetId }),
    ]);
    return res.json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not remove quote" });
  }
};
