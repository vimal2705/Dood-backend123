const Routine = require("../models/Routine");
const Task = require("../models/Task");

const HORIZON_DAYS = 14;

const offsetMinutesOf = (value) => {
  const offset = Number(value);
  if (!Number.isFinite(offset) || offset < -840 || offset > 840) {
    return -new Date().getTimezoneOffset();
  }
  return offset;
};

const startOfZonedDay = (offsetMinutes, from = new Date()) => {
  const shifted = new Date(from.getTime() + offsetMinutes * 60000);
  return new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) -
      offsetMinutes * 60000,
  );
};

const plusDays = (localMidnight, days, offsetMinutes) => {
  const shifted = new Date(localMidnight.getTime() + offsetMinutes * 60000);
  return new Date(
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate() + days,
    ) - offsetMinutes * 60000,
  );
};

const zonedWeekday = (instant, offsetMinutes) =>
  new Date(instant.getTime() + offsetMinutes * 60000).getUTCDay();

const materializeRoutines = async (userId, tzOffsetMinutes) => {
  const routines = await Routine.find({ userId });
  if (!routines.length) return;

  const offset = offsetMinutesOf(tzOffsetMinutes);
  const today = startOfZonedDay(offset);
  const horizonEnd = plusDays(today, HORIZON_DAYS, offset);

  const existing = await Task.find({
    userId,
    routineId: { $in: routines.map((routine) => routine._id) },
    routineOn: { $gte: today, $lt: horizonEnd },
  })
    .select("routineId routineOn")
    .setOptions({ _recursed: true });

  const taken = new Set(
    existing.map((task) => `${String(task.routineId)}:${new Date(task.routineOn).getTime()}`),
  );

  const creates = [];
  routines.forEach((routine) => {
    const days = new Set(routine.weekdays || []);
    for (let step = 0; step < HORIZON_DAYS; step += 1) {
      const routineOn = plusDays(today, step, offset);
      if (!days.has(zonedWeekday(routineOn, offset))) continue;
      const key = `${String(routine._id)}:${routineOn.getTime()}`;
      if (taken.has(key)) continue;
      taken.add(key);
      creates.push({
        userId,
        title: routine.title,
        priority: "medium",
        dueDate: new Date(routineOn.getTime() + 18 * 60 * 60 * 1000),
        routineId: routine._id,
        routineOn,
      });
    }
  });

  if (!creates.length) return;
  try {
    await Task.insertMany(creates, { ordered: false });
  } catch (error) {
    const ignored =
      error?.code === 11000 ||
      (error?.writeErrors || []).every((item) => item?.code === 11000);
    if (!ignored) throw error;
  }
};

const futureCopyFilter = (userId, routineId, tzOffsetMinutes) => ({
  userId,
  routineId,
  isCompleted: false,
  missedFrom: null,
  dateChangeReason: "",
  routineOn: { $gte: startOfZonedDay(offsetMinutesOf(tzOffsetMinutes)) },
});

const dropFutureCopies = async (userId, routineId, weekdays, tzOffsetMinutes) => {
  const keep = new Set(weekdays || []);
  const offset = offsetMinutesOf(tzOffsetMinutes);
  const future = await Task.find(futureCopyFilter(userId, routineId, offset)).setOptions({
    _recursed: true,
  });
  const stale = future.filter(
    (task) => !keep.has(zonedWeekday(new Date(task.routineOn), offset)),
  );
  if (!stale.length) return;
  await Task.deleteMany({ _id: { $in: stale.map((task) => task._id) } });
};

const renameFutureCopies = async (userId, routineId, title, tzOffsetMinutes) => {
  await Task.updateMany(futureCopyFilter(userId, routineId, tzOffsetMinutes), {
    $set: { title },
  });
};

module.exports = {
  materializeRoutines,
  dropFutureCopies,
  renameFutureCopies,
  futureCopyFilter,
};
