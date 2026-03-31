// src/middleware/authMiddleware.js
// JWT Authentication Middleware
// Demonstrates: middleware pattern, JWT verification, requiring own files

const jwt = require("jsonwebtoken");
const User = require("../models/User"); // Requiring our own file

// ─── Protect Route Middleware ─────────────────────────────────────────────────
// Verifies JWT token and attaches user to request object
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if Authorization header exists and starts with "Bearer"
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(" ")[1];
      console.log("🔑 Token received in middleware"); // Debug log
    }

    // If no token found, deny access
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided. Please log in.",
      });
    }

    // Verify the token using JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token decoded for userId:", decoded.id); // Debug log

    // Find user by ID from decoded token (exclude password field)
    const currentUser = await User.findById(decoded.id).select("-password");

    // If user no longer exists (was deleted after token was issued)
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "The user belonging to this token no longer exists.",
      });
    }

    // Attach user to request object for use in controllers
    req.user = currentUser;
    console.log(`👤 Authenticated user: ${currentUser.name} (${currentUser.email})`);

    next(); // Move to next middleware or controller
  } catch (error) {
    console.error("❌ Auth Middleware Error:", error.message); // Debug log

    // Handle specific JWT errors
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token. Please log in again.",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please log in again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Authentication failed. Please try again.",
    });
  }
};

module.exports = { protect };
