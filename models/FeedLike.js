const mongoose = require("mongoose");

const feedLikeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["reel", "quote", "dream"],
      required: true,
    },
    targetId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
  },
  { timestamps: true },
);

feedLikeSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });
feedLikeSchema.index({ targetType: 1, targetId: 1 });

module.exports = mongoose.model("FeedLike", feedLikeSchema);
