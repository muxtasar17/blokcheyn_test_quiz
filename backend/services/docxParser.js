const mammoth = require("mammoth");
const { estimateCorrectIndex } = require("../utils/answerEstimator");

const OPTION_PATTERN = /^([a-dA-D])[.)]\s*(.+)$/;

const normalizeAnswerKey = (rawAnswerKey, questionCount) => {
  if (!rawAnswerKey) {
    return null;
  }

  let parsed = rawAnswerKey;
  if (typeof rawAnswerKey === "string") {
    parsed = JSON.parse(rawAnswerKey);
  }

  if (Array.isArray(parsed)) {
    if (parsed.length < questionCount) {
      throw new Error("Answer key length is smaller than parsed questions.");
    }
    return parsed.map((item) => String(item).toLowerCase().trim());
  }

  if (typeof parsed === "object") {
    const result = [];
    for (let i = 1; i <= questionCount; i += 1) {
      result.push(String(parsed[i] ?? "").toLowerCase().trim());
    }
    return result;
  }

  throw new Error("Invalid answerKey format. Use JSON array or object.");
};

const parseDocxQuestions = async (buffer, rawAnswerKey) => {
  if (!buffer) {
    throw new Error("File buffer missing.");
  }

  const { value } = await mammoth.extractRawText({ buffer });
  const lines = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const items = [];
  let current = null;

  const pushCurrentIfValid = () => {
    if (!current) return;
    if (current.options.length === 4) {
      items.push(current);
    }
    current = null;
  };

  lines.forEach((line) => {
    const optionMatch = line.match(OPTION_PATTERN);

    if (optionMatch && current) {
      current.options.push(optionMatch[2].trim());
      return;
    }

    pushCurrentIfValid();
    current = {
      question: line.replace(/^\d+[.)]\s*/, "").trim(),
      options: []
    };
  });

  pushCurrentIfValid();

  if (!items.length) {
    throw new Error("No valid questions found in DOCX.");
  }

  const answerKey = normalizeAnswerKey(rawAnswerKey, items.length);

  return items
    .map((item, index) => {
      let correctIndex = estimateCorrectIndex(item.question, item.options);
      if (answerKey?.[index]) {
        const letter = answerKey[index];
        correctIndex = "abcd".indexOf(letter);
      }

      if (correctIndex < 0 || correctIndex > 3) {
        correctIndex = 0;
      }

      return {
        question: item.question,
        options: item.options.slice(0, 4),
        correctIndex
      };
    })
    .filter((item) => item.question && item.options.length === 4);
};

module.exports = {
  parseDocxQuestions
};
