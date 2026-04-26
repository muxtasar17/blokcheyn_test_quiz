const shuffle = require("lodash.shuffle");

const shuffleQuestionOptions = (questionDoc) => {
  const question = questionDoc.toObject ? questionDoc.toObject() : { ...questionDoc };

  const mappedOptions = question.options.map((text, index) => ({
    text,
    originalIndex: index
  }));

  const shuffledOptions = shuffle(mappedOptions);
  const correctIndex = shuffledOptions.findIndex((item) => item.originalIndex === question.correctIndex);

  return {
    _id: question._id,
    question: question.question,
    options: shuffledOptions.map((item) => item.text),
    correctIndex
  };
};

const pickRandomQuestions = (questions, limit) => {
  const randomized = shuffle(questions);
  if (!limit || limit >= randomized.length) {
    return randomized;
  }
  return randomized.slice(0, limit);
};

module.exports = {
  shuffleQuestionOptions,
  pickRandomQuestions
};
