import express from "express";
import { getDB } from "../db.mjs";

const router = express.Router();

// Handle user search by username
router.get("/", async (req, res) => {
  try {
    const db = getDB();
    const query = req.query.q?.trim();
    const currentUsername = req.session?.username;

    if (!query) {
      return res.json({ success: true, users: [] }); 
    }

    // Build the query object
    const findQuery = {
      username: { $regex: new RegExp(query, "i") },
    };
    
    // Exclude the logged-in user, if a current user exists
    if (currentUsername) {
      findQuery.username = {
          ...findQuery.username, 
          $ne: currentUsername
      }; 
    }

    // Find users that match the query
    const users = await db
      .collection("users")
      .find(findQuery, { projection: { password: 0 } })
      .limit(10)
      .toArray();

    if (!users.length) {
      return res.json({ success: true, users: [] });
    }

    // Get following list for the logged-in user
    let followingIds = [];
    if (currentUsername) {
      const currentUser = await db
        .collection("users")
        .findOne({ username: currentUsername });
      
      // Ensure IDs are strings for comparison
      followingIds = currentUser?.following?.map((id) => id.toString()) || []; 
    }

    // Add follow status to each returned user
    const usersWithStatus = users.map((u) => ({
      username: u.username,
      _id: u._id,
      isFollowing: followingIds.includes(u._id.toString()), 
    }));

    res.json({ success: true, users: usersWithStatus });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});


export default router;