import express from "express";
import { getDB } from "../db.mjs";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const db = getDB();
    const query = req.query.q?.trim();

    // Default: latest posts
    const matchQuery = query
      ? {
          $or: [
            { caption: { $regex: new RegExp(query, "i") } },
            { text: { $regex: new RegExp(query, "i") } },
            { tags: { $elemMatch: { $regex: new RegExp(query, "i") } } },
          ],
        }
      : {};

    const posts = await db
      .collection("posts")
      .aggregate([
        { $match: matchQuery },
        {
          $addFields: {
            // Normalize possible author fields
            authorUsername: {
              $ifNull: [
                "$authorUsername",
                {
                  $cond: [
                    { $regexMatch: { input: "$authorId", regex: /^[a-zA-Z0-9_]+$/ } },
                    "$authorId",
                    null,
                  ],
                },
              ],
            },
            authorObjectId: {
              $cond: {
                if: { $regexMatch: { input: "$authorId", regex: /^[0-9a-fA-F]{24}$/ } },
                then: { $toObjectId: "$authorId" },
                else: null,
              },
            },
          },
        },
        {
          $lookup: {
            from: "users",
            let: { authorObj: "$authorObjectId", authorUser: "$authorUsername" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $or: [
                      { $eq: ["$_id", "$$authorObj"] },
                      { $eq: ["$username", "$$authorUser"] },
                    ],
                  },
                },
              },
              { $project: { username: 1, avatarUrl: 1 } },
            ],
            as: "authorData",
          },
        },
        {
          $addFields: {
            authorUsername: {
              $ifNull: ["$authorUsername", { $arrayElemAt: ["$authorData.username", 0] }],
            },
            authorAvatar: { $arrayElemAt: ["$authorData.avatarUrl", 0] },
          },
        },
        { $project: { authorData: 0, authorObjectId: 0 } },
        { $sort: { createdAt: -1 } },
        { $limit: query ? 20 : 10 },
      ])
      .toArray();

    res.json({ success: true, contents: posts });
  } catch (err) {
    console.error("Content search error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});

export default router;
