const mongoose = require("mongoose");

const quoteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    line: {
      type: String,
      required: true,
      trim: true,
      maxlength: 220,
    },
    by: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
  },
  { timestamps: true },
);

quoteSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Quote", quoteSchema);
