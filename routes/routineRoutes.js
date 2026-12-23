const express = require("express");
const { body, param } = require("express-validator");
const {
  listRoutines,
  createRoutine,
  updateRoutine,
  deleteRoutine,
} = require("../controllers/routineController");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", listRoutines);
router.post(
  "/",
  body("title", "Title is required").trim().notEmpty().isLength({ max: 100 }),
  body("weekdays", "Pick the days").isArray({ min: 1, max: 7 }),
  createRoutine,
);
router.put(
  "/:id",
  param("id", "Routine id is required").isMongoId(),
  body("title", "Title is required").optional().trim().notEmpty().isLength({ max: 100 }),
  body("weekdays", "Pick the days").optional().isArray({ min: 1, max: 7 }),
  updateRoutine,
);
router.delete(
  "/:id",
  param("id", "Routine id is required").isMongoId(),
  deleteRoutine,
);

module.exports = router;
