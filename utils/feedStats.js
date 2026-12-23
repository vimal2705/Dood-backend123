const FeedLike = require("../models/FeedLike");
const FeedComment = require("../models/FeedComment");

const keyOf = (targetType, targetId) => `${targetType}:${targetId}`;

const emptyStats = () => ({ likeCount: 0, liked: false, commentCount: 0 });

const statsFor = async (targets, viewerId) => {
  const unique = [];
  const seen = new Set();
  (targets || []).forEach((item) => {
    const targetType = String(item?.targetType || "");
    const targetId = String(item?.targetId || "");
    if (!targetType || !targetId) return;
    const key = keyOf(targetType, targetId);
    if (seen.has(key)) return;
    seen.add(key);
    unique.push({ targetType, targetId });
  });

  const stats = {};
  unique.forEach((item) => {
    stats[keyOf(item.targetType, item.targetId)] = emptyStats();
  });
  if (!unique.length) return stats;

  const match = {
    $or: unique.map((item) => ({
      targetType: item.targetType,
      targetId: item.targetId,
    })),
  };

  const [likeRows, commentRows, likedRows] = await Promise.all([
    FeedLike.aggregate([
      { $match: match },
      {
        $group: {
          _id: { targetType: "$targetType", targetId: "$targetId" },
          count: { $sum: 1 },
        },
      },
    ]),
    FeedComment.aggregate([
      { $match: match },
      {
        $group: {
          _id: { targetType: "$targetType", targetId: "$targetId" },
          count: { $sum: 1 },
        },
      },
    ]),
    viewerId
      ? FeedLike.find({ userId: viewerId, ...match }).select("targetType targetId")
      : [],
  ]);

  likeRows.forEach((row) => {
    const key = keyOf(row._id.targetType, row._id.targetId);
    if (stats[key]) stats[key].likeCount = row.count;
  });
  commentRows.forEach((row) => {
    const key = keyOf(row._id.targetType, row._id.targetId);
    if (stats[key]) stats[key].commentCount = row.count;
  });
  likedRows.forEach((row) => {
    const key = keyOf(row.targetType, row.targetId);
    if (stats[key]) stats[key].liked = true;
  });

  return stats;
};

module.exports = { keyOf, emptyStats, statsFor };
