require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const dreamRoutes = require("./routes/dreamRoutes");
const actionRoutes = require("./routes/actionRoutes");
const taskRoutes = require("./routes/taskRoutes");
const ideaRoutes = require("./routes/ideaRoutes");
const noteRoutes = require("./routes/noteRoutes");
const moneyRoutes = require("./routes/moneyRoutes");
const aiRoutes = require("./routes/aiRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const productivityRoutes = require("./routes/productivityRoutes");
const focusRoutes = require("./routes/focusRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const appConfigRoutes = require("./routes/appConfigRoutes");
const reelRoutes = require("./routes/reelRoutes");
const quoteRoutes = require("./routes/quoteRoutes");
const feedRoutes = require("./routes/feedRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const routineRoutes = require("./routes/routineRoutes");
const earlyAccessRoutes = require("./routes/earlyAccessRoutes");

// Initialize app
const app = express();

// Reverse proxy (Railway/Render/etc.) sets X-Forwarded-For.
// Trust only the first hop so rate-limit can key by client IP.
app.set("trust proxy", 1);

// Connect to database
connectDB();

const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === "production" ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, try again later" },
});

const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many events" },
});

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === "production" ? 30 : 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Mentor is busy. Try again in a few minutes." },
});

const {
  googleVerificationMeta,
  robotsTxt,
  sitemapXml,
  schemaJson,
} = require("./utils/siteSeo");
const schemaHash = require("crypto")
  .createHash("sha256")
  .update(schemaJson())
  .digest("base64");

// Middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "script-src": ["'self'", `'sha256-${schemaHash}'`],
        "style-src": ["'self'", "https:", "'unsafe-inline'"],
        "font-src": ["'self'", "https:", "data:"],
        "img-src": ["'self'", "data:"],
      },
    },
  }),
);
app.use(express.static(path.join(__dirname, "public"), { index: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (
        process.env.NODE_ENV !== "production" ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  }),
);

// Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/dreams", dreamRoutes);
app.use("/api/actions", actionRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ideas", ideaRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/money", moneyRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/productivity", productivityRoutes);
app.use("/api/focus-sessions", focusRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/app-config", appConfigRoutes);
app.use("/api/reels", reelRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/feed", feedRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/analytics", analyticsLimiter, analyticsRoutes);
app.use("/api/routines", routineRoutes);
app.use("/api/early-access", earlyAccessRoutes);

const { privacyHtml, supportHtml, termsHtml } = require("./utils/privacyPolicy");

app.get("/robots.txt", (_req, res) => {
  res.set("Content-Type", "text/plain; charset=utf-8");
  res.status(200).send(robotsTxt());
});
app.get("/sitemap.xml", (_req, res) => {
  res.set("Content-Type", "application/xml; charset=utf-8");
  res.status(200).send(sitemapXml());
});
app.get("/dood-schema.json", (_req, res) => {
  res.set("Content-Type", "application/ld+json; charset=utf-8");
  res.status(200).send(schemaJson());
});
app.get(/^\/(google[a-zA-Z0-9_-]+\.html)$/, (req, res) => {
  const expected = String(process.env.GOOGLE_SITE_VERIFICATION_FILE || "").trim();
  const fileName = String(req.params[0] || "");
  if (!expected || fileName !== expected) {
    return res.status(404).send("Not found");
  }
  res.set("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(`google-site-verification: ${fileName}`);
});

app.get(["/privacy", "/privacy-policy"], (_req, res) => {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(privacyHtml());
});
app.get(["/terms", "/terms-of-service"], (_req, res) => {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(termsHtml());
});
app.get(["/support", "/help"], (_req, res) => {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(supportHtml());
});

app.get("/", (_req, res) => {
  const file = path.join(__dirname, "public", "index.html");
  const html = require("fs").readFileSync(file, "utf8");
  const meta = googleVerificationMeta();
  const withMeta = meta ? html.replace("</title>", `</title>\n  ${meta}`) : html;
  const withSchema = withMeta.replace(
    "</head>",
    `  <script type="application/ld+json">${schemaJson()}</script>\n</head>`,
  );
  res.set("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(withSchema);
});

app.get("/health", (_req, res) => {
  const mongoose = require("mongoose");
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    ok: ready,
    service: "dood",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err?.code === "LIMIT_FILE_SIZE") {
    const message =
      err.field === "video"
        ? "Video is too large (max 40MB)"
        : "Image is too large (max 6MB)";
    return res.status(400).json({ success: false, message });
  }
  if (err?.message === "Only image files are allowed" || err?.message === "Only video files are allowed") {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Something went wrong" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
