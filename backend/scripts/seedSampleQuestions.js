const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("../utils/connectDB");
const Question = require("../models/Question");
const sampleQuestions = require("./sampleQuestions");

dotenv.config({ path: ".env" });

const seed = async () => {
  try {
    await connectDB();
    await Question.deleteMany({});
    await Question.insertMany(sampleQuestions);
    console.log(`Seed complete. Inserted ${sampleQuestions.length} questions.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seed();
