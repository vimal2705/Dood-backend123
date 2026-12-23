const mongoose = require("mongoose");

const feedCommentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["reel", "quote"],
      required: true,
    },
    targetId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 280,
    },
  },
  { timestamps: true },
);

feedCommentSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

module.exports = mongoose.model("FeedComment", feedCommentSchema);
