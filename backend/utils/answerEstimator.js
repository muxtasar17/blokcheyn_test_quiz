const normalizeText = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const tokenize = (text) => normalizeText(text).split(" ").filter(Boolean);

const STOP_WORDS = new Set([
  "qaysi",
  "nima",
  "nimani",
  "uchun",
  "bilan",
  "emas",
  "ham",
  "eng",
  "asosiy",
  "va",
  "yoki",
  "bu",
  "da",
  "degan",
  "ni",
  "ga",
  "mi",
  "bo",
  "bo_ladi",
  "bo_lgan"
]);

const POSITIVE_HINTS = [
  "konsensus",
  "taqsimlangan",
  "sha",
  "private",
  "validator",
  "bitcoin",
  "kriptografiya",
  "o zgarmas",
  "blockchain",
  "hash",
  "peer",
  "shaffof"
];

const NEGATIVE_HINTS = ["faqat", "hech", "doim", "imkonsiz", "notogri", "xato"];

const overlapScore = (questionTokens, optionTokens) => {
  if (!optionTokens.length) return 0;
  const optionSet = new Set(optionTokens);
  let score = 0;
  questionTokens.forEach((token) => {
    if (STOP_WORDS.has(token)) return;
    if (token.length <= 2) return;
    if (optionSet.has(token)) score += 2;
  });
  return score;
};

const hintScore = (optionText) => {
  const normalized = normalizeText(optionText);
  let score = 0;
  POSITIVE_HINTS.forEach((hint) => {
    if (normalized.includes(hint)) score += 1;
  });
  NEGATIVE_HINTS.forEach((hint) => {
    if (normalized.includes(hint)) score -= 1;
  });
  return score;
};

const estimateCorrectIndex = (question, options) => {
  const q = normalizeText(question);
  const questionTokens = tokenize(q);
  const isNegativeQuestion = /\b(emas|xato|noto g ri|notogri)\b/.test(q);

  const scored = options.map((option, index) => {
    const optionTokens = tokenize(option);
    const base = overlapScore(questionTokens, optionTokens);
    const hint = hintScore(option);
    let total = base + hint;

    if (isNegativeQuestion) {
      total = -total;
    }

    return { index, total };
  });

  scored.sort((a, b) => b.total - a.total || a.index - b.index);
  return scored[0]?.index ?? 0;
};

module.exports = {
  estimateCorrectIndex
};
