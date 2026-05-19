// ============================================
// Express Server — Main Entry Point
// Blog Platform with Comments
// ============================================

const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Import DB client to initialize database connection verification
require("./db");

// Import route modules
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const commentRoutes = require("./routes/comments");

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// Global Middlewares
// ============================================
app.use(cors({ origin: process.env.CORS_ORIGIN || "*", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from "public"
app.use(express.static(path.join(__dirname, "public")));

// ============================================
// API Endpoints
// ============================================

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Authentication routes
app.use("/api", authRoutes); // /api/register, /api/login

// Posts routes
app.use("/api/posts", postRoutes); // /api/posts, /api/posts/:id

// Comments routes
app.use("/api", commentRoutes); // /api/posts/:id/comments, /api/comments/:id

// ============================================
// Static HTML Page Deliveries (Routes)
// ============================================

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

app.get("/post", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "post.html"));
});

app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

// ============================================
// 404 Catch-All Handler
// ============================================
app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    res.status(404).json({ error: "API endpoint not found." });
  } else {
    // SPA fallback or homepage redirect
    res.redirect("/");
  }
});

// ============================================
// Global Error Handler
// ============================================
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err.stack);
  res.status(500).json({ error: "Internal server error." });
});

// ============================================
// Start server listening
// ============================================
app.listen(PORT, () => {
  console.log(`🚀 Blog server running at http://localhost:${PORT}`);
});

module.exports = app;
