const { validationResult } = require("express-validator");
const Routine = require("../models/Routine");
const Task = require("../models/Task");
const {
  materializeRoutines,
  dropFutureCopies,
  renameFutureCopies,
  futureCopyFilter,
} = require("../utils/materializeRoutines");

const cleanWeekdays = (value) =>
  [...new Set((Array.isArray(value) ? value : []).map((day) => Number(day)))]
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)
    .sort((a, b) => a - b);

const failValidation = (req, res) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return false;
  res.status(400).json({ success: false, errors: errors.array() });
  return true;
};

exports.listRoutines = async (req, res) => {
  try {
    const routines = await Routine.find({ userId: req.user.id }).sort({ createdAt: 1 });
    res.json({ success: true, routines });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createRoutine = async (req, res) => {
  try {
    if (failValidation(req, res)) return;
    const weekdays = cleanWeekdays(req.body.weekdays);
    if (!weekdays.length) {
      return res.status(400).json({ success: false, message: "Pick at least one day" });
    }
    const routine = await Routine.create({
      userId: req.user.id,
      title: String(req.body.title).trim(),
      weekdays,
    });
    await materializeRoutines(req.user.id, req.body.tzOffsetMinutes);
    res.status(201).json({ success: true, routine });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateRoutine = async (req, res) => {
  try {
    if (failValidation(req, res)) return;
    const routine = await Routine.findOne({ _id: req.params.id, userId: req.user.id });
    if (!routine) {
      return res.status(404).json({ success: false, message: "Routine not found" });
    }
    if (req.body.title != null) {
      routine.title = String(req.body.title).trim();
    }
    if (req.body.weekdays != null) {
      const weekdays = cleanWeekdays(req.body.weekdays);
      if (!weekdays.length) {
        return res.status(400).json({ success: false, message: "Pick at least one day" });
      }
      routine.weekdays = weekdays;
    }
    await routine.save();
    await dropFutureCopies(
      req.user.id,
      routine._id,
      routine.weekdays,
      req.body.tzOffsetMinutes,
    );
    await renameFutureCopies(
      req.user.id,
      routine._id,
      routine.title,
      req.body.tzOffsetMinutes,
    );
    await materializeRoutines(req.user.id, req.body.tzOffsetMinutes);
    res.json({ success: true, routine });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteRoutine = async (req, res) => {
  try {
    const routine = await Routine.findOne({ _id: req.params.id, userId: req.user.id });
    if (!routine) {
      return res.status(404).json({ success: false, message: "Routine not found" });
    }
    await Task.deleteMany(
      futureCopyFilter(req.user.id, routine._id, req.query.tzOffsetMinutes),
    );
    await routine.deleteOne();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
