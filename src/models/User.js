// src/models/User.js
// Mongoose schema and model for User
// Demonstrates: require(), 3rd party modules, Mongoose schema, bcrypt

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the User Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Never return password in queries by default
    },
  },
  {
    timestamps: true, // Auto-adds createdAt and updatedAt fields
  }
);

// ─── Mongoose Middleware (Pre-save Hook) ────────────────────────────────────
// Runs BEFORE saving a user document — hashes password automatically
userSchema.pre("save", async function (next) {
  // Only hash if password was modified (prevents re-hashing on other updates)
  if (!this.isModified("password")) {
    return next();
  }

  console.log("🔐 Hashing password before save..."); // Debug log

  // Generate salt and hash password using bcrypt
  const salt = await bcrypt.genSalt(12); // 12 rounds = strong security
  this.password = await bcrypt.hash(this.password, salt);

  next(); // Continue to save
});

// ─── Instance Method ────────────────────────────────────────────────────────
// Reusable function: compare entered password with hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model
const User = mongoose.model("User", userSchema);

module.exports = User;
