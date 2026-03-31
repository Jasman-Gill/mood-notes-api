// src/app.js
// Main Express Application Entry Point
// Demonstrates: require(), 3rd party modules, requiring own files, modular architecture

// Load environment variables FIRST (before anything else)
require("dotenv").config();

const express = require("express");
const path = require("path");
const connectDB = require("./config/db");       // Requiring our own file
const authRoutes = require("./routes/authRoutes"); // Requiring our own file
const noteRoutes = require("./routes/noteRoutes"); // Requiring our own file
const webRoutes = require("./routes/webRoutes"); // Requiring our own file

// Initialize Express app
const app = express();

// ─── View Engine Setup ────────────────────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ─── Database Connection ──────────────────────────────────────────────────────
connectDB(); // Connect to MongoDB

// ─── Middleware Setup ─────────────────────────────────────────────────────────

// Parse incoming JSON request bodies (enables req.body)
app.use(express.json());

// Parse URL-encoded data (for form submissions)
app.use(express.urlencoded({ extended: true }));

// Serve static frontend assets (CSS/JS)
app.use(express.static(path.join(__dirname, "public")));

// ─── Request Logger (Debug Middleware) ───────────────────────────────────────
// Logs every incoming request — helpful for debugging
app.use((req, res, next) => {
  console.log(`\n🌐 [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ─── API Routes ───────────────────────────────────────────────────────────────
// Frontend pages
app.use("/", webRoutes);

// API routes
// Mount routers at specific paths
app.use("/api/auth", authRoutes);  // Authentication routes
app.use("/api/notes", noteRoutes); // Notes routes (protected)

// ─── API Health Check Route ───────────────────────────────────────────────────
app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🎉 Mood-Based Smart Notes API is running!",
    version: "1.0.0",
    endpoints: {
      auth: {
        signup: "POST /api/auth/signup",
        login: "POST /api/auth/login",
        me: "GET /api/auth/me (Protected)",
      },
      notes: {
        create: "POST /api/notes (Protected)",
        getAll: "GET /api/notes (Protected)",
        getOne: "GET /api/notes/:id (Protected)",
        delete: "DELETE /api/notes/:id (Protected)",
        stats: "GET /api/notes/stats (Protected)",
      },
    },
  });
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────
// Catches any routes that don't match above
app.use("*", (req, res) => {
  console.log(`⚠️  404 - Route not found: ${req.originalUrl}`); // Debug log
  res.status(404).json({
    success: false,
    message: `Route '${req.originalUrl}' not found. Check the API documentation at GET /api`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("💥 Unhandled Error:", err.stack); // Debug log
  res.status(500).json({
    success: false,
    message: "Something went wrong! Please try again.",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});


const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log("\n╔════════════════════════════════════════════╗");
  console.log("║    🚀 Mood-Based Smart Notes API           ║");
  console.log("╠════════════════════════════════════════════╣");
  console.log(`║  Server  : http://localhost:${PORT}           ║`);
  console.log(`║  Mode    : ${process.env.NODE_ENV || "development"}                     ║`);
  console.log("╚════════════════════════════════════════════╝\n");
});

module.exports = app;
