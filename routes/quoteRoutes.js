const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const { listQuotes, createQuote, deleteQuote } = require("../controllers/quoteController");

const router = express.Router();

router.use(auth);

router.get("/", listQuotes);
router.post(
  "/",
  body("line", "Write a quote or thought first").trim().notEmpty().isLength({ max: 220 }),
  body("by").optional().trim().isLength({ max: 80 }),
  createQuote,
);
router.delete("/:id", deleteQuote);

module.exports = router;
