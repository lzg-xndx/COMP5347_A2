// Express entry: env checks, middleware, API routes, global error handling.
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { connectDb } from "./config/db.js";
import { authRouter } from "./routes/auth.routes.js";
import { quizRouter } from "./routes/quiz.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { fail, ok } from "./utils/apiEnvelope.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();

const port = Number(process.env.PORT || 4000);
// Required secrets; exit early if misconfigured.
const mongoUrl = process.env.MONGO_URL;
if (!mongoUrl) {
  // eslint-disable-next-line no-console
  console.error("Missing MONGO_URL in environment.");
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  // eslint-disable-next-line no-console
  console.error("Missing JWT_SECRET in environment.");
  process.exit(1);
}

await connectDb(mongoUrl);

// Security, CORS, JSON body, request logging.
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
    credentials: true
  })
);
app.use(express.json({ limit: "50kb" }));
app.use(morgan("dev"));

// Throttle brute-force login attempts.
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => fail(res, "Too many login attempts. Try again later.", 429)
});

app.get("/api/health", (req, res) => ok(res, { status: "ok" }));

app.use("/api/auth/login", loginLimiter);
// Mount REST routers under /api.
app.use("/api/auth", authRouter);
app.use("/api/quiz", quizRouter);
app.use("/api/admin", adminRouter);

app.use((req, res) => fail(res, "Not Found", 404));
app.use(errorMiddleware);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

