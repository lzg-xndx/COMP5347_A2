// Admin-only gate; must run after requireAuth.
import { fail } from "../utils/apiEnvelope.js";

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return fail(res, "Forbidden", 403);
  return next();
}

