const mongoose = require("mongoose");

const routineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Please name the routine"],
      trim: true,
      maxlength: [100, "Title cannot be more than 100 characters"],
    },
    weekdays: {
      type: [
        {
          type: Number,
          min: 0,
          max: 6,
        },
      ],
      required: true,
      validate: {
        validator: (value) =>
          Array.isArray(value) &&
          value.length > 0 &&
          value.length <= 7 &&
          new Set(value).size === value.length,
        message: "Pick at least one day",
      },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Routine", routineSchema);
