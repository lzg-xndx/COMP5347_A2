// Global error handler: maps common errors to API envelope.
import { fail } from "../utils/apiEnvelope.js";

// eslint-disable-next-line no-unused-vars
export function errorMiddleware(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Malformed JSON request body.
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return fail(res, "Invalid JSON payload", 400);
  }

  // Mongo duplicate key (e.g., username unique race condition).
  if (err?.name === "MongoServerError" && err?.code === 11000) {
    const field = Object.keys(err?.keyPattern || {})[0] || "field";
    return fail(res, `${field} already exists`, 409);
  }

  // Mongoose model validation errors.
  if (err?.name === "ValidationError") {
    const first = Object.values(err?.errors || {})[0];
    return fail(res, first?.message || "Validation failed", 400);
  }

  // Invalid Mongo ObjectId cast.
  if (err?.name === "CastError") {
    return fail(res, `Invalid ${err?.path || "id"}`, 400);
  }

  const status = err?.statusCode || err?.status || 500;
  const message = status >= 500 ? "Internal Server Error" : err?.message || "Error";
  return fail(res, message, status);
}

