const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("../utils/connectDB");
const Question = require("../models/Question");
const { parseDocxQuestions } = require("../services/docxParser");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const DOCX_PATH =
  process.env.DOCX_SOURCE_PATH || "c:\\Users\\Muhiddin\\Downloads\\Telegram Desktop\\Blockchain_testlar_talabalar.docx";
const ANSWER_KEY_PATH = process.env.ANSWER_KEY_PATH || "";

const run = async () => {
  try {
    if (!fs.existsSync(DOCX_PATH)) {
      throw new Error(`DOCX file not found: ${DOCX_PATH}`);
    }

    const buffer = fs.readFileSync(DOCX_PATH);
    const answerKeyRaw = ANSWER_KEY_PATH && fs.existsSync(ANSWER_KEY_PATH) ? fs.readFileSync(ANSWER_KEY_PATH, "utf8") : null;
    const parsed = await parseDocxQuestions(buffer, answerKeyRaw);

    await connectDB();
    await Question.deleteMany({});
    await Question.insertMany(parsed);

    console.log(`Imported ${parsed.length} questions from DOCX.`);
    if (!answerKeyRaw) {
      console.log("Note: answer key file not provided. Correct answers were estimated automatically.");
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Import failed:", error.message);
    process.exit(1);
  }
};

run();
