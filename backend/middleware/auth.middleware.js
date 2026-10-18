// JWT Bearer auth: attaches req.user or returns 401.
import jwt from "jsonwebtoken";
import { fail } from "../utils/apiEnvelope.js";
import { User } from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) return fail(res, "Unauthorized", 401);

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).lean();
    if (!user) return fail(res, "Unauthorized", 401);

    req.user = { id: String(user._id), username: user.username, role: user.role };
    return next();
  } catch {
    return fail(res, "Unauthorized", 401);
  }
}
