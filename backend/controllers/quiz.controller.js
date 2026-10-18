// Quiz flow: categories, random questions, submit/score, attempts, leaderboard.
import { z } from "zod";
import mongoose from "mongoose";
import { Question } from "../models/Question.js";
import { Score } from "../models/Score.js";
import { ok, fail } from "../utils/apiEnvelope.js";

// Fisher-Yates shuffle for random question order.
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function listCategories(req, res) {
  const cats = await Question.distinct("category", { isActive: true });
  const sorted = cats.filter(Boolean).map(String).sort((a, b) => a.localeCompare(b));
  return ok(res, sorted);
}

const getQuizSchema = z.object({
  category: z.string().min(1),
  limit: z.coerce.number().int().min(6).max(10).default(6)
});

// Return N random active questions for a category (no correct answers exposed).
export async function getQuiz(req, res) {
  const parsed = getQuizSchema.safeParse(req.query);
  if (!parsed.success) return fail(res, parsed.error.issues[0]?.message || "Invalid query", 400);

  const { category, limit } = parsed.data;
  const questions = await Question.find({ isActive: true, category })
    .select({ text: 1, options: 1, category: 1 })
    .lean();

  if (questions.length < limit) return fail(res, `Not enough active questions in category '${category}'`, 400);

  const picked = shuffle(questions).slice(0, limit);
  return ok(res, picked);
}

const submitSchema = z.object({
  category: z.string().min(1),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionIndex: z.number().int().min(0).max(3)
      })
    )
    .min(6)
    .max(10)
});

// Validate answers, score attempt, persist Score document.
export async function submitQuiz(req, res) {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0]?.message || "Invalid body", 400);

  const { category, answers } = parsed.data;

  const unique = new Set(answers.map((a) => a.questionId));
  if (unique.size !== answers.length) return fail(res, "Duplicate questionId in answers", 400);

  const ids = answers.map((a) => a.questionId);
  for (const id of ids) {
    if (!mongoose.isValidObjectId(id)) return fail(res, "Invalid questionId", 400);
  }

  const questions = await Question.find({ _id: { $in: ids }, isActive: true, category })
    .select({ correctOptionIndex: 1, category: 1 })
    .lean();

  if (questions.length !== ids.length) return fail(res, "One or more questions not found/active/in category", 400);

  const byId = new Map(questions.map((q) => [String(q._id), q]));
  const enriched = answers.map((a) => {
    const q = byId.get(a.questionId);
    const isCorrect = q.correctOptionIndex === a.selectedOptionIndex;
    return { questionId: q._id, selectedOptionIndex: a.selectedOptionIndex, isCorrect };
  });

  const score = enriched.reduce((sum, a) => sum + (a.isCorrect ? 1 : 0), 0);

  const attempt = await Score.create({
    user: req.user.id,
    score,
    category,
    answers: enriched
  });

  return ok(res, { attemptId: String(attempt._id), score }, 201);
}

export async function myAttempts(req, res) {
  const attempts = await Score.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .select({ score: 1, category: 1, answers: 1, createdAt: 1 })
    .populate("answers.questionId", "text options category")
    .lean();

  return ok(res, attempts);
}

const leaderboardSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

export async function leaderboard(req, res) {
  const parsed = leaderboardSchema.safeParse(req.query);
  if (!parsed.success) return fail(res, parsed.error.issues[0]?.message || "Invalid query", 400);

  const { limit } = parsed.data;
  const rows = await Score.find({})
    .sort({ score: -1, createdAt: -1 })
    .limit(limit)
    .select({ score: 1, createdAt: 1, category: 1, user: 1 })
    .populate("user", "username")
    .lean();

  const shaped = rows.map((r) => ({
    attemptId: String(r._id),
    username: r.user?.username || "unknown",
    score: r.score,
    category: r.category,
    createdAt: r.createdAt
  }));

  return ok(res, shaped);
}

