// Quiz attempt (score record) with per-question answer breakdown.
import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    selectedOptionIndex: { type: Number, required: true, min: 0, max: 3 },
    isCorrect: { type: Boolean, required: true }
  },
  { _id: false }
);

const scoreSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    score: { type: Number, required: true, min: 0, max: 10, index: true },
    category: { type: String, required: true, index: true },
    answers: { type: [answerSchema], required: true }
  },
  { timestamps: true }
);

export const Score = mongoose.model("Score", scoreSchema);

