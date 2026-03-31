const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.render("pages/home", { title: "Mood Notes" });
});

router.get("/login", (req, res) => {
  res.render("pages/login", { title: "Login" });
});

router.get("/signup", (req, res) => {
  res.render("pages/signup", { title: "Sign Up" });
});

router.get("/dashboard", (req, res) => {
  res.render("pages/dashboard", { title: "Dashboard" });
});

module.exports = router;
