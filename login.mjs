import express from "express";
import { getDB } from "../db.mjs";

const router = express.Router();

// Handle user login
router.post("/", async (req, res) => {
  try {
    const db = getDB();
    const { username, password } = req.body;

    const user = await db.collection("users").findOne({ username, password });
    if (!user)
      return res.json({ success: false, message: "Invalid credentials." });

    req.session.userId = user._id;
    req.session.username = user.username;

    res.json({
      success: true,
      user: { username: user.username },
    });
  } catch (err) {
    console.error("Login error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error during login." });
  }
});

// Handle user logout
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: "Logged out." });
  });
});

// Return current login status
router.get("/status", (req, res) => {
  if (req.session?.username) {
    return res.json({
      success: true,
      user: { username: req.session.username },
    });
  }
  res.json({ success: false, message: "Not logged in." });
});

export default router;
