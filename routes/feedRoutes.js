const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const {
  getStats,
  toggleLike,
  listComments,
  createComment,
} = require("../controllers/feedController");

const router = express.Router();

router.use(auth);

router.get("/stats", getStats);
router.post("/:type/:id/like", toggleLike);
router.get("/:type/:id/comments", listComments);
router.post(
  "/:type/:id/comments",
  body("text", "Write a comment first").trim().notEmpty().isLength({ max: 280 }),
  createComment,
);

module.exports = router;
