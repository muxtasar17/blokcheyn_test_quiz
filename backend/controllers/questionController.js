const Question = require("../models/Question");
const { asyncHandler } = require("../middleware/errorMiddleware");
const { parseDocxQuestions } = require("../services/docxParser");
const { pickRandomQuestions, shuffleQuestionOptions } = require("../utils/shuffle");

const getQuestions = asyncHandler(async (req, res) => {
  const questions = await Question.find().sort({ createdAt: -1 });
  res.json(questions);
});

const getQuiz = asyncHandler(async (req, res) => {
  const totalCount = await Question.countDocuments();
  const requestedLimit = req.query.limit === "all" ? totalCount : Number(req.query.limit) || totalCount;
  const limit = Math.max(1, Math.min(requestedLimit, totalCount));

  const questions = await Question.find({}, { __v: 0 }).lean();
  const randomized = pickRandomQuestions(questions, limit).map((q) => shuffleQuestionOptions(q));

  res.json({
    totalPool: totalCount,
    total: randomized.length,
    questions: randomized
  });
});

const createQuestion = asyncHandler(async (req, res) => {
  const { question, options, correctIndex } = req.body;

  if (!question || !Array.isArray(options) || options.length !== 4 || correctIndex === undefined) {
    res.status(400);
    throw new Error("question, options(4), correctIndex are required.");
  }

  const newQuestion = await Question.create({
    question: question.trim(),
    options: options.map((item) => String(item).trim()),
    correctIndex: Number(correctIndex)
  });

  res.status(201).json(newQuestion);
});

const deleteQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await Question.findByIdAndDelete(id);

  if (!deleted) {
    res.status(404);
    throw new Error("Question not found.");
  }

  res.json({ message: "Question deleted." });
});

const importDocxQuestions = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    res.status(400);
    throw new Error("DOCX file is required. Send field name: file");
  }

  const parsedQuestions = await parseDocxQuestions(req.file.buffer, req.body.answerKey);
  const operations = parsedQuestions.map((item) => ({
    updateOne: {
      filter: { question: item.question },
      update: { $setOnInsert: item },
      upsert: true
    }
  }));

  const bulkResult = await Question.bulkWrite(operations);

  return res.status(201).json({
    message: "Import completed.",
    insertedCount: bulkResult.upsertedCount || 0,
    skippedCount: parsedQuestions.length - (bulkResult.upsertedCount || 0)
  });
});

module.exports = {
  getQuestions,
  getQuiz,
  createQuestion,
  deleteQuestion,
  importDocxQuestions
};
