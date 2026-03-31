const mongoose = require("mongoose");

// Arrow function to connect to MongoDB
const connectDB = async () => {
  try {
    console.log("⏳ Connecting to MongoDB...");

    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Debug log: shows which host we connected to
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
  } catch (error) {
    // Debug log: shows the exact connection error
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1); // Exit process with failure
  }
};

// Export the function so app.js can require() it
module.exports = connectDB;
