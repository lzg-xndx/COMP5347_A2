// Auth handlers: register, login, JWT issue, /me.
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "../models/User.js";
import { ok, fail } from "../utils/apiEnvelope.js";

const registerSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128)
});

const loginSchema = registerSchema;

// Issue JWT with user id, username, role.
function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0]?.message || "Invalid input", 400);

  const { username, password } = parsed.data;
  const existing = await User.findOne({ username }).lean();
  if (existing) return fail(res, "Username already taken", 409);

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, passwordHash, role: "user" });
  const token = signToken(user);
  return ok(res, { token, user: { id: String(user._id), username: user.username, role: user.role } }, 201);
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0]?.message || "Invalid input", 400);

  const { username, password } = parsed.data;
  const user = await User.findOne({ username });
  if (!user) return fail(res, "Invalid credentials", 401);

  const okPw = await bcrypt.compare(password, user.passwordHash);
  if (!okPw) return fail(res, "Invalid credentials", 401);

  const token = signToken(user);
  return ok(res, { token, user: { id: String(user._id), username: user.username, role: user.role } });
}

export async function me(req, res) {
  return ok(res, { user: req.user });
}
