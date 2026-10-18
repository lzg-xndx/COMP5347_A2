// Admin question CRUD (auth + admin required on all routes).
import express from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";
import {
  bulkImport,
  createQuestion,
  deleteQuestion,
  listQuestions,
  toggleQuestion,
  updateQuestion
} from "../controllers/admin.controller.js";

export const adminRouter = express.Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/questions", listQuestions);
adminRouter.post("/questions", createQuestion);
adminRouter.post("/questions/bulk", bulkImport);
adminRouter.patch("/questions/:id", updateQuestion);
adminRouter.patch("/questions/:id/toggle", toggleQuestion);
adminRouter.delete("/questions/:id", deleteQuestion);

