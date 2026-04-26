const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      trim: true
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    correct: {
      type: Number,
      required: true,
      min: 0
    },
    wrong: {
      type: Number,
      required: true,
      min: 0
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    mode: {
      type: String,
      default: "custom"
    },
    mistakes: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
        question: { type: String, required: true },
        options: { type: [String], required: true },
        selectedIndex: { type: Number, required: true, min: 0, max: 3 },
        correctIndex: { type: Number, required: true, min: 0, max: 3 }
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Result", resultSchema);
