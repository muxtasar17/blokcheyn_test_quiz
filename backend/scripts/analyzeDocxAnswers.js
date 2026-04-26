const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { parseDocxQuestions } = require("../services/docxParser");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const DOCX_PATH =
  process.env.DOCX_SOURCE_PATH || "c:\\Users\\Muhiddin\\Downloads\\Telegram Desktop\\Blockchain_testlar_talabalar.docx";
const OUT_DIR = path.join(__dirname, "..", "data");

const run = async () => {
  try {
    if (!fs.existsSync(DOCX_PATH)) {
      throw new Error(`DOCX file not found: ${DOCX_PATH}`);
    }
    if (!fs.existsSync(OUT_DIR)) {
      fs.mkdirSync(OUT_DIR, { recursive: true });
    }

    const buffer = fs.readFileSync(DOCX_PATH);
    const parsed = await parseDocxQuestions(buffer, null);
    const letters = ["a", "b", "c", "d"];

    const answerKey = parsed.map((item, idx) => ({
      number: idx + 1,
      answer: letters[item.correctIndex] || "a"
    }));

    fs.writeFileSync(path.join(OUT_DIR, "generated_answer_key.json"), JSON.stringify(answerKey, null, 2), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, "parsed_questions.json"), JSON.stringify(parsed, null, 2), "utf8");

    console.log(`Analyzed ${parsed.length} questions.`);
    console.log(`Saved: ${path.join(OUT_DIR, "generated_answer_key.json")}`);
    console.log(`Saved: ${path.join(OUT_DIR, "parsed_questions.json")}`);
  } catch (error) {
    console.error("Analyze failed:", error.message);
    process.exit(1);
  }
};

run();
