import express from "express";
import { getDB } from "../db.mjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a new post
router.post("/posts", async (req, res) => {
  try {
    const db = getDB();
    if (!req.session?.username)
      return res.json({ success: false, message: "Not logged in." });

    const { caption } = req.body;
    const file = req.files?.image;

    if (!caption || !file)
      return res.json({ success: false, message: "Caption and image required." });

    const uploadDir = path.resolve(__dirname, "../public/uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const filename = `${Date.now()}_${file.name}`;
    const filepath = path.join(uploadDir, filename);
    await file.mv(filepath);

    const imageUrl = `http://127.0.0.1:8080/uploads/${filename}`;

    const post = {
      username: req.session.username,
      caption,
      imageUrl,
      createdAt: new Date(),
    };

    await db.collection("posts").insertOne(post);

    const posts = await db
      .collection("posts")
      .find({ username: req.session.username })
      .toArray();

    res.json({ success: true, posts });
  } catch (err) {
    console.error("Post upload error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error during post upload." });
  }
});

// Get all posts for the logged-in user
router.get("/posts", async (req, res) => {
  try {
    const db = getDB();
    if (!req.session?.username)
      return res.json({ success: false, message: "Not logged in." });

    const posts = await db
      .collection("posts")
      .find({ username: req.session.username })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ success: true, posts });
  } catch (err) {
    console.error("Get posts error:", err);
    res
      .status(500)
      .json({ success: false, message: "Error loading posts." });
  }
});

export default router;
