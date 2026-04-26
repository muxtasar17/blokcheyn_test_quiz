const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length === 4;
        },
        message: "Exactly 4 options are required."
      }
    },
    correctIndex: {
      type: Number,
      required: true,
      min: 0,
      max: 3
    }
  },
  {
    timestamps: true
  }
);

questionSchema.index({ question: 1 }, { unique: true });

module.exports = mongoose.model("Question", questionSchema);
