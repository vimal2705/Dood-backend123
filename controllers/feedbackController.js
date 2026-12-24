const Feedback = require("../models/Feedback");
const { validationResult } = require("express-validator");

const MAX_LENGTH = 500;
const MIN_LENGTH = 8;
const MAX_PER_DAY = 8;

exports.createFeedback = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const message = String(req.body?.message || "").trim();
    if (message.length < MIN_LENGTH) {
      return res.status(400).json({
        success: false,
        message: "Write a little more about the feature you want.",
      });
    }
    if (message.length > MAX_LENGTH) {
      return res.status(400).json({
        success: false,
        message: "Keep the suggestion under 500 characters.",
      });
    }

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await Feedback.countDocuments({
      userId: req.user.id,
      createdAt: { $gte: since },
    });
    if (recent >= MAX_PER_DAY) {
      return res.status(429).json({
        success: false,
        message: "You can send 8 suggestions a day. Try again tomorrow.",
      });
    }

    const feedback = await Feedback.create({
      userId: req.user.id,
      message,
      kind: "feature",
    });

    return res.status(201).json({
      success: true,
      feedback: {
        id: String(feedback._id),
        message: feedback.message,
        createdAt: feedback.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Could not send feedback",
    });
  }
};
