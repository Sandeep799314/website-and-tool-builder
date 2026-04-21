// src/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const dns = require("dns");

// Force IPv4 to avoid network unreachable errors on some IPv6-enabled networks
dns.setDefaultResultOrder("ipv4first");

const { initFirebase } = require("./config/firebase");

// ── Init Firebase Admin ───────────────────────────────────────────
initFirebase();

// ── App setup ─────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ── Security & Logging middleware ─────────────────────────────────
app.use(helmet());
app.use(morgan("dev"));

// ── CORS ──────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ── Body parsers ──────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Rate limiting ─────────────────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: "Too many requests. Please try again later." },
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message: { error: "Too many inquiries submitted. Please try again later." },
});

app.use("/api/", generalLimiter);
app.use("/api/contact/:agentId", contactLimiter);

// ── Routes ────────────────────────────────────────────────────────
app.use("/api/pages", require("./routes/pages"));
app.use("/api/packages", require("./routes/packages"));
app.use("/api/contact", require("./routes/contact"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/calendar", require("./routes/calendar"));
app.use("/api/email", require("./routes/email"));

// ── Health check ──────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── 404 handler ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

// ── Start server ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Travsplatform backend running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health\n`);
});
