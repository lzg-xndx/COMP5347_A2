// Quiz routes: categories, fetch quiz, submit, attempts, leaderboard.
import express from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware.js";
import { getQuiz, leaderboard, listCategories, myAttempts, submitQuiz } from "../controllers/quiz.controller.js";
import { fail } from "../utils/apiEnvelope.js";

export const quizRouter = express.Router();

quizRouter.get("/categories", listCategories);
quizRouter.get("/", getQuiz);

// Rate-limit quiz submissions per IP.
const submitLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => fail(res, "Too many submit attempts. Try again later.", 429)
});

quizRouter.post("/submit", submitLimiter, requireAuth, submitQuiz);
quizRouter.get("/attempts/me", requireAuth, myAttempts);
quizRouter.get("/leaderboard", leaderboard);

