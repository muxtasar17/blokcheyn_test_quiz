const express = require("express");
const multer = require("multer");
const {
  getQuestions,
  getQuiz,
  createQuestion,
  deleteQuestion,
  importDocxQuestions
} = require("../controllers/questionController");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.get("/questions", getQuestions);
router.get("/quiz", getQuiz);
router.post("/questions", createQuestion);
router.delete("/questions/:id", deleteQuestion);
router.post("/import-docx", upload.single("file"), importDocxQuestions);

module.exports = router;
