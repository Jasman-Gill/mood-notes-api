// src/routes/noteRoutes.js
// Defines all note-related routes (all protected by JWT middleware)
// Demonstrates: Express Router, middleware chaining, requiring own files

const express = require("express");
const router = express.Router();

// Import controllers (requiring our own files)
const {
  createNote,
  getAllNotes,
  getNoteById,
  deleteNote,
  getNoteStats,
} = require("../controllers/noteController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");

// ─── Apply protect middleware to ALL note routes ──────────────────────────────
// All routes below will require a valid JWT token
router.use(protect);

// ─── Note Routes ─────────────────────────────────────────────────────────────

// GET  /api/notes/stats  →  Analytics: mood breakdown (MUST be before /:id)
router.get("/stats", getNoteStats);

// POST /api/notes        →  Create new note with auto mood detection
router.post("/", createNote);

// GET  /api/notes        →  Get all notes for logged-in user
router.get("/", getAllNotes);

// GET  /api/notes/:id    →  Get single note by ID
router.get("/:id", getNoteById);

// DELETE /api/notes/:id  →  Delete a note by ID
router.delete("/:id", deleteNote);

module.exports = router;
