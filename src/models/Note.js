// src/models/Note.js
// Mongoose schema and model for Note
// Demonstrates: Mongoose schema, references between models, enum validation

const mongoose = require("mongoose");

// Define the Note Schema
const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title cannot be empty"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      minlength: [1, "Content cannot be empty"],
      maxlength: [5000, "Content cannot exceed 5000 characters"],
    },
    mood: {
      type: String,
      enum: ["happy", "sad", "angry", "anxious", "excited", "neutral"], // Allowed moods
      default: "neutral",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId, // Reference to User model
      ref: "User",
      required: [true, "User reference is required"],
    },
    quote: {
      type: String,
      default: null, // Stores the motivational quote (bonus feature)
    },
    quoteAuthor: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true, // Auto-adds createdAt and updatedAt
  }
);

// Create and export the Note model
const Note = mongoose.model("Note", noteSchema);

module.exports = Note;
