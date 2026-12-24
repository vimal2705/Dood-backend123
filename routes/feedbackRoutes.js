const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const { createFeedback } = require("../controllers/feedbackController");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  body("message", "Write the feature you want")
    .trim()
    .isLength({ min: 8, max: 500 }),
  createFeedback,
);

module.exports = router;
