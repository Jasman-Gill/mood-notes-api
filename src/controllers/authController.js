// src/controllers/authController.js
// Handles User Registration and Login logic
// Demonstrates: async/await, arrow functions, JSON handling, error handling, JWT

const jwt = require("jsonwebtoken");
const User = require("../models/User"); // Requiring our own file

// ─── Helper: Generate JWT Token ───────────────────────────────────────────────
// Reusable function to generate JWT
const generateToken = (userId) => {
  console.log("🎫 Generating JWT for userId:", userId); // Debug log
  return jwt.sign(
    { id: userId },           // Payload
    process.env.JWT_SECRET,   // Secret key from .env
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } // Expiration
  );
};

// ─── CONTROLLER: Signup ───────────────────────────────────────────────────────
// POST /api/auth/signup
// Registers a new user
const signup = async (req, res) => {
  try {
    console.log("📥 Signup request received:", req.body); // Debug log

    // Destructure user input from request body (JSON handling)
    const { name, email, password } = req.body;

    // Basic input validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Check if email already exists in database
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.log("⚠️  Email already exists:", email); // Debug log
      return res.status(400).json({
        success: false,
        message: "Email already registered. Please use a different email or login.",
      });
    }

    // Create new user (password is auto-hashed via pre-save hook in User model)
    const user = await User.create({ name, email, password });
    console.log("✅ User created with ID:", user._id); // Debug log

    // Generate JWT token
    const token = generateToken(user._id);

    // Send success response (never send password back)
    res.status(201).json({
      success: true,
      message: "Account created successfully! Welcome aboard 🎉",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("❌ Signup Error:", error.message); // Debug log

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error during signup. Please try again.",
    });
  }
};

// ─── CONTROLLER: Login ────────────────────────────────────────────────────────
// POST /api/auth/login
// Authenticates user and returns JWT token
const login = async (req, res) => {
  try {
    console.log("📥 Login request received for email:", req.body.email); // Debug log

    // Destructure credentials from request body
    const { email, password } = req.body;

    // Validate that both fields are provided
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find user by email — explicitly select password (it's excluded by default)
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user) {
      console.log("⚠️  User not found for email:", email); // Debug log
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with hashed password using our reusable method
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      console.log("⚠️  Incorrect password for:", email); // Debug log
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    console.log("✅ Login successful for:", user.name); // Debug log

    // Generate JWT token
    const token = generateToken(user._id);

    // Send success response
    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}! 👋`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("❌ Login Error:", error.message); // Debug log
    res.status(500).json({
      success: false,
      message: "Server error during login. Please try again.",
    });
  }
};

// ─── CONTROLLER: Get Current User Profile ────────────────────────────────────
// GET /api/auth/me  (Protected Route)
const getMe = async (req, res) => {
  try {
    // req.user is attached by authMiddleware
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    console.error("❌ GetMe Error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Export controllers as object (requiring own file pattern)
module.exports = { signup, login, getMe };
