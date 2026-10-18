// Admin question CRUD, toggle active, bulk import with dedup.
import { z } from "zod";
import mongoose from "mongoose";
import { Question } from "../models/Question.js";
import { ok, fail } from "../utils/apiEnvelope.js";

const questionSchema = z.object({
  text: z.string().trim().min(1).max(500),
  options: z.array(z.string().trim().min(1).max(200)).length(4),
  correctOptionIndex: z.number().int().min(0).max(3),
  category: z.string().trim().min(1).max(64),
  isActive: z.boolean().optional()
}).strict();

function makeQuestionKey(question) {
  return `${question.text.trim().toLowerCase()}__${question.category.trim().toLowerCase()}`;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Case-insensitive duplicate check within same category.
async function findDuplicateQuestion(text, category, excludeId = null) {
  const query = {
    text: new RegExp(`^${escapeRegex(text.trim())}$`, "i"),
    category: new RegExp(`^${escapeRegex(category.trim())}$`, "i")
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Question.findOne(query).lean();
}

export async function createQuestion(req, res) {
  const parsed = questionSchema.safeParse(req.body);

  if (!parsed.success) {
    return fail(res, parsed.error.issues[0]?.message || "Invalid body", 400);
  }

  const duplicate = await findDuplicateQuestion(parsed.data.text, parsed.data.category);

  if (duplicate) {
    return fail(res, "Duplicate question already exists in this category", 409);
  }

  const created = await Question.create({
    ...parsed.data,
    isActive: parsed.data.isActive ?? true
  });

  return ok(res, created, 201);
}

export async function updateQuestion(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return fail(res, "Invalid id", 400);
  }

  const parsed = questionSchema.partial().safeParse(req.body);

  if (!parsed.success) {
    return fail(res, parsed.error.issues[0]?.message || "Invalid body", 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return fail(res, "No fields to update", 400);
  }

  const current = await Question.findById(id).lean();

  if (!current) {
    return fail(res, "Not found", 404);
  }

  const nextText = parsed.data.text ?? current.text;
  const nextCategory = parsed.data.category ?? current.category;

  const duplicate = await findDuplicateQuestion(nextText, nextCategory, id);

  if (duplicate) {
    return fail(res, "Duplicate question already exists in this category", 409);
  }

  const updated = await Question.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true, runValidators: true }
  ).lean();

  return ok(res, updated);
}

export async function deleteQuestion(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return fail(res, "Invalid id", 400);
  }

  const deleted = await Question.findByIdAndDelete(id).lean();

  if (!deleted) {
    return fail(res, "Not found", 404);
  }

  return ok(res, { deleted: true });
}

export async function toggleQuestion(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return fail(res, "Invalid id", 400);
  }

  const parsed = z.object({
    isActive: z.boolean()
  }).strict().safeParse(req.body);

  if (!parsed.success) {
    return fail(res, "Invalid body", 400);
  }

  const updated = await Question.findByIdAndUpdate(
    id,
    { $set: { isActive: parsed.data.isActive } },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return fail(res, "Not found", 404);
  }

  return ok(res, updated);
}

export async function listQuestions(req, res) {
  const questions = await Question.find({})
    .sort({ updatedAt: -1 })
    .select("text options correctOptionIndex category isActive createdAt updatedAt")
    .lean();

  return ok(res, questions);
}

const bulkSchema = z.object({
  items: z.array(questionSchema).min(1).max(500)
}).strict();

export async function bulkImport(req, res) {
  const parsed = bulkSchema.safeParse(req.body);

  if (!parsed.success) {
    return fail(res, parsed.error.issues[0]?.message || "Invalid body", 400);
  }

  let inserted = 0;
  let skipped = 0;
  const duplicates = [];
  const seenKeys = new Set();

  for (const q of parsed.data.items) {
    const key = makeQuestionKey(q);

    if (seenKeys.has(key)) {
      skipped++;
      duplicates.push({
        text: q.text,
        category: q.category,
        reason: "Duplicate inside imported JSON"
      });
      continue;
    }

    seenKeys.add(key);

    const exists = await findDuplicateQuestion(q.text, q.category);

    if (exists) {
      skipped++;
      duplicates.push({
        text: q.text,
        category: q.category,
        reason: "Already exists in database"
      });
      continue;
    }

    await Question.create({
      ...q,
      isActive: q.isActive ?? true
    });

    inserted++;
  }

  return ok(res, { inserted, skipped, duplicates }, 201);
}