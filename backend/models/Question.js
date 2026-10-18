// Quiz question: four options, one correct index, category, active flag.
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4 && arr.every((s) => typeof s === "string" && s.trim().length > 0),
        message: "options must be an array of 4 non-empty strings"
      },
      required: true
    },
    correctOptionIndex: { type: Number, required: true, min: 0, max: 3 },
    category: { type: String, required: true, trim: true, index: true },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

export const Question = mongoose.model("Question", questionSchema);

