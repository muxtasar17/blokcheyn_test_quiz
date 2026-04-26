const Result = require("../models/Result");
const { asyncHandler } = require("../middleware/errorMiddleware");

const createResult = asyncHandler(async (req, res) => {
  const { userId, total, correct, wrong, percentage, mode, mistakes = [] } = req.body;

  if (!userId || total === undefined || correct === undefined || wrong === undefined || percentage === undefined) {
    res.status(400);
    throw new Error("userId, total, correct, wrong, percentage are required.");
  }

  const result = await Result.create({
    userId: String(userId),
    total: Number(total),
    correct: Number(correct),
    wrong: Number(wrong),
    percentage: Number(percentage),
    mode: mode || "custom",
    mistakes
  });

  res.status(201).json(result);
});

const getResults = asyncHandler(async (req, res) => {
  const { userId } = req.query;
  const filter = userId ? { userId } : {};

  const results = await Result.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json(results);
});

module.exports = {
  createResult,
  getResults
};
