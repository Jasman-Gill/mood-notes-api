// src/controllers/noteController.js
// Handles all Note CRUD operations + Analytics
// Demonstrates: async/await, arrow functions, JSON handling, requiring own files

const axios = require("axios");
const Note = require("../models/Note");           // Requiring our own model
const { analyzeMood, getMoodEmoji } = require("../utils/moodAnalyzer"); // Requiring our utility

// ─── Helper: Fetch Motivational Quote (Bonus Feature) ────────────────────────
// Calls external Quote API using Axios
const fetchMotivationalQuote = async () => {
  try {
    console.log("🌐 Fetching motivational quote from external API..."); // Debug log
    const response = await axios.get(process.env.QUOTE_API_URL, {
      timeout: 3000, // 3 second timeout so it doesn't slow down the API
    });

    if (response.data && response.data.content) {
      return {
        quote: response.data.content,
        author: response.data.author || "Unknown",
      };
    }
    return null;
  } catch (error) {
    // Don't fail the main request if quote API fails
    console.log("⚠️  Could not fetch quote (non-critical):", error.message);
    return null;
  }
};

// ─── CONTROLLER: Create Note ──────────────────────────────────────────────────
// POST /api/notes
// Creates a new note with auto mood detection
const createNote = async (req, res) => {
  try {
    console.log("📥 Create note request from user:", req.user._id); // Debug log

    const { title, content } = req.body;

    // Validate inputs
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Please provide both title and content",
      });
    }

    // Auto-detect mood using our reusable utility function
    const moodResult = analyzeMood(title + " " + content);

    // Fetch motivational quote (bonus feature — non-blocking)
    const quoteData = await fetchMotivationalQuote();

    // Create the note in MongoDB
    const note = await Note.create({
      title,
      content,
      mood: moodResult.mood,
      user: req.user._id, // Attached by authMiddleware
      quote: quoteData ? quoteData.quote : null,
      quoteAuthor: quoteData ? quoteData.author : null,
    });

    console.log(`✅ Note created: "${title}" | Mood: ${moodResult.mood}`); // Debug log

    // Send success response with all details
    res.status(201).json({
      success: true,
      message: "Note created successfully!",
      note: {
        id: note._id,
        title: note.title,
        content: note.content,
        mood: note.mood,
        moodEmoji: getMoodEmoji(note.mood),
        createdAt: note.createdAt,
      },
      moodAnalysis: {
        detectedMood: moodResult.mood,
        confidence: `${moodResult.confidence}%`,
        matchedKeywords: moodResult.matchedKeywords,
      },
      // Motivational quote (bonus)
      ...(quoteData && {
        motivationalQuote: {
          quote: quoteData.quote,
          author: quoteData.author,
        },
      }),
    });
  } catch (error) {
    console.error("❌ Create Note Error:", error.message); // Debug log

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }

    res.status(500).json({
      success: false,
      message: "Server error while creating note. Please try again.",
    });
  }
};

// ─── CONTROLLER: Get All Notes ────────────────────────────────────────────────
// GET /api/notes
// Returns all notes for the logged-in user
const getAllNotes = async (req, res) => {
  try {
    console.log("📥 Get all notes request from user:", req.user._id); // Debug log

    // Support optional mood filter: GET /api/notes?mood=happy
    const filter = { user: req.user._id };
    if (req.query.mood) {
      filter.mood = req.query.mood;
      console.log(`🔍 Filtering by mood: ${req.query.mood}`);
    }

    // Find all notes for this user, sorted by newest first
    const notes = await Note.find(filter).sort({ createdAt: -1 });

    console.log(`✅ Found ${notes.length} notes for user`); // Debug log

    // Add emoji to each note
    const notesWithEmoji = notes.map((note) => ({
      id: note._id,
      title: note.title,
      content: note.content,
      mood: note.mood,
      moodEmoji: getMoodEmoji(note.mood),
      createdAt: note.createdAt,
    }));

    res.status(200).json({
      success: true,
      count: notes.length,
      notes: notesWithEmoji,
    });
  } catch (error) {
    console.error("❌ Get All Notes Error:", error.message);
    res.status(500).json({ success: false, message: "Server error fetching notes." });
  }
};

// ─── CONTROLLER: Get Single Note ──────────────────────────────────────────────
// GET /api/notes/:id
// Returns a single note by ID (only if it belongs to logged-in user)
const getNoteById = async (req, res) => {
  try {
    console.log(`📥 Get note by ID: ${req.params.id}`); // Debug log

    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id, // Security: only find notes belonging to this user
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found or you don't have permission to view it.",
      });
    }

    res.status(200).json({
      success: true,
      note: {
        id: note._id,
        title: note.title,
        content: note.content,
        mood: note.mood,
        moodEmoji: getMoodEmoji(note.mood),
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
        // Include quote if it was saved
        ...(note.quote && {
          motivationalQuote: {
            quote: note.quote,
            author: note.quoteAuthor,
          },
        }),
      },
    });
  } catch (error) {
    console.error("❌ Get Note Error:", error.message);

    // Handle invalid MongoDB ObjectId format
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID format.",
      });
    }

    res.status(500).json({ success: false, message: "Server error fetching note." });
  }
};

// ─── CONTROLLER: Delete Note ──────────────────────────────────────────────────
// DELETE /api/notes/:id
// Deletes a note (only if it belongs to logged-in user)
const deleteNote = async (req, res) => {
  try {
    console.log(`📥 Delete note request: ID ${req.params.id}`); // Debug log

    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id, // Security: only delete notes belonging to this user
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found or you don't have permission to delete it.",
      });
    }

    console.log(`✅ Note deleted: "${note.title}"`); // Debug log

    res.status(200).json({
      success: true,
      message: `Note "${note.title}" deleted successfully.`,
    });
  } catch (error) {
    console.error("❌ Delete Note Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid note ID format." });
    }

    res.status(500).json({ success: false, message: "Server error deleting note." });
  }
};

// ─── CONTROLLER: Mood Analytics / Stats ──────────────────────────────────────
// GET /api/notes/stats
// Returns count of notes grouped by mood for the logged-in user
const getNoteStats = async (req, res) => {
  try {
    console.log("📊 Stats request from user:", req.user._id); // Debug log

    // Use MongoDB aggregation pipeline to group and count by mood
    const moodStats = await Note.aggregate([
      {
        $match: { user: req.user._id }, // Only this user's notes
      },
      {
        $group: {
          _id: "$mood",    // Group by mood field
          count: { $sum: 1 }, // Count each mood
        },
      },
    ]);

    // Transform aggregation result into a clean JSON object
    const stats = {
      happy: 0,
      sad: 0,
      angry: 0,
      anxious: 0,
      excited: 0,
      neutral: 0,
    };

    moodStats.forEach((item) => {
      if (stats.hasOwnProperty(item._id)) {
        stats[item._id] = item.count;
      }
    });

    // Total note count
    const totalNotes = Object.values(stats).reduce((sum, count) => sum + count, 0);

    // Find dominant mood
    const dominantMood = Object.entries(stats).reduce(
      (max, [mood, count]) => (count > max.count ? { mood, count } : max),
      { mood: "neutral", count: 0 }
    );

    console.log("✅ Stats calculated:", stats); // Debug log

    res.status(200).json({
      success: true,
      totalNotes,
      moodBreakdown: stats,
      dominantMood: {
        mood: dominantMood.mood,
        emoji: getMoodEmoji(dominantMood.mood),
        count: dominantMood.count,
      },
      // Percentage breakdown
      percentages: Object.fromEntries(
        Object.entries(stats).map(([mood, count]) => [
          mood,
          totalNotes > 0 ? `${Math.round((count / totalNotes) * 100)}%` : "0%",
        ])
      ),
    });
  } catch (error) {
    console.error("❌ Stats Error:", error.message);
    res.status(500).json({ success: false, message: "Server error fetching stats." });
  }
};

// Export all controllers
module.exports = {
  createNote,
  getAllNotes,
  getNoteById,
  deleteNote,
  getNoteStats,
};
