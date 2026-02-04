import express from "express";
import { getDB } from "../db.mjs";
import { ObjectId } from "mongodb";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const db = getDB();

    // Ensure user is logged in
    if (!req.session?.username)
      return res.json({ success: false, message: "Not logged in." });

    // Get current user data
    const currentUser = await db
      .collection("users")
      .findOne({ username: req.session.username });

    if (!currentUser)
      return res.json({ success: false, message: "User not found." });

    // Convert following IDs to ObjectId instances safely
    const followingIds = (currentUser.following || [])
      .map((id) => {
        try {
          return typeof id === "string" ? new ObjectId(id) : id;
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    // Fetch followed user profiles
    const followedUsers = await db
      .collection("users")
      .find({ _id: { $in: followingIds } })
      .project({ _id: 1, username: 1 })
      .toArray();

    const followedUsernames = followedUsers.map((u) => u.username);
    const followedIds = followedUsers.map((u) => u._id);

    // Fetch recent posts by followed users
    const posts = await db
      .collection("posts")
      .find({
        $or: [
          { username: { $in: followedUsernames } },
          { user: { $in: followedIds } },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // Example static breaking news
    const breakingNews = [
      {
        title: "Lando Norris is 2025 F1 World Champion!",
        summary:
          "After a thrilling battle in Abu Dhabi, Lando Norris scores P3 and becomes 2025 World Champion.",
      },
      {
        title: "Teams Test 2026 Prototype Cars",
        summary: "Hybrid upgrades already turning heads in the paddock.",
      },
    ];

    res.json({ success: true, posts, breakingNews });
  } catch (err) {
    console.error("Feed error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error loading feed." });
  }
});

export default router;
