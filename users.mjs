import express from "express";
import { getDB } from "../db.mjs";

const router = express.Router();

// Middleware to verify user authentication
function isAuthenticated(req, res, next) {
  if (req.session?.username) return next();
  res.status(401).json({ success: false, message: "Authentication required." });
}

// Get current logged-in user
router.get("/me", async (req, res) => {
  try {
    const db = getDB();

    if (!req.session?.username) {
      return res.json({ success: false, message: "Not logged in." });
    }

    const user = await db.collection("users").findOne(
      { username: req.session.username },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.json({ success: false, message: "User not found." });
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error("Get current user error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});

// Get a user's public profile and their posts
router.get("/:username", async (req, res) => {
  try {
    const db = getDB();
    const user = await db.collection("users").findOne(
      { username: req.params.username },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.json({ success: false, message: "User not found." });
    }

    // Fetch posts that belong to the user, matching by userId or username
    const posts = await db
      .collection("posts")
      .find({
        $or: [{ user: user._id }, { username: user.username }],
      })
      .toArray();

    res.json({ success: true, user, posts });
  } catch (err) {
    console.error("Fetch profile error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});

// Follow another user
router.post("/:username/follow", isAuthenticated, async (req, res) => {
  try {
    const db = getDB();

    const currentUser = await db
      .collection("users")
      .findOne({ username: req.session.username });

    const targetUser = await db
      .collection("users")
      .findOne({ username: req.params.username });

    if (!targetUser) {
      return res.json({ success: false, message: "User not found." });
    }

    if (currentUser._id.equals(targetUser._id)) {
      return res.json({
        success: false,
        message: "You can’t follow yourself.",
      });
    }

    await db.collection("users").updateOne(
      { _id: currentUser._id },
      { $addToSet: { following: targetUser._id } }
    );

    res.json({
      success: true,
      message: `You are now following @${targetUser.username}`,
    });
  } catch (err) {
    console.error("Follow error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});

// Unfollow a user
router.delete("/:username/unfollow", isAuthenticated, async (req, res) => {
  try {
    const db = getDB();

    const currentUser = await db
      .collection("users")
      .findOne({ username: req.session.username });

    const targetUser = await db
      .collection("users")
      .findOne({ username: req.params.username });

    if (!targetUser) {
      return res.json({ success: false, message: "User not found." });
    }

    await db.collection("users").updateOne(
      { _id: currentUser._id },
      { $pull: { following: targetUser._id } }
    );

    res.json({
      success: true,
      message: `You unfollowed @${targetUser.username}`,
    });
  } catch (err) {
    console.error("Unfollow error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});

export default router;
