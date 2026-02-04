import express from "express";
import { getDB } from "../db.mjs";

const router = express.Router();

// Handle user registration
router.post("/", async (req, res) => {
  try {
    const db = getDB();
    const { username, password } = req.body;

    // Validate required fields
    if (!username || !password) {
      return res.json({
        success: false,
        message: "Username and password required.",
      });
    }

    // Check for existing username
    const existing = await db.collection("users").findOne({ username });
    if (existing) {
      return res.json({ success: false, message: "Username already taken." });
    }

    // Create new user record
    const newUser = {
      username,
      password,
      bio: "",
      following: [],
      createdAt: new Date(),
    };

    const result = await db.collection("users").insertOne(newUser);

    // Start session for the new user
    req.session.userId = result.insertedId;
    req.session.username = username;

    res.json({ success: true, user: newUser });
  } catch (err) {
    console.error("Register error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error during registration." });
  }
});

export default router;
