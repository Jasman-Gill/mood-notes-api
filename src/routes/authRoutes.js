// src/routes/authRoutes.js
// Defines all authentication-related routes
// Demonstrates: Express Router, requiring own files, modular routing

const express = require("express");
const router = express.Router(); // Create a modular router

// Import controllers (requiring our own files)
const { signup, login, getMe } = require("../controllers/authController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");

// ─── Auth Routes ──────────────────────────────────────────────────────────────

// POST /api/auth/signup  →  Register a new user
router.post("/signup", signup);

// POST /api/auth/login   →  Login and get JWT token
router.post("/login", login);

// GET  /api/auth/me      →  Get current logged-in user (Protected)
router.get("/me", protect, getMe);

module.exports = router;
