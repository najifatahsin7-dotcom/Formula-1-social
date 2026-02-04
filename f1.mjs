import express from "express";
import fetch from "node-fetch";
import { parseString } from "xml2js";

const router = express.Router();

// Fetch the latest F1 race session
router.get("/latest-race", async (req, res) => {
  try {
    // Find the most recent race (session_type = Race)
    const sessionsRes = await fetch("https://api.openf1.org/v1/sessions?session_type=Race&year=2025");
    const sessions = await sessionsRes.json();

    if (!sessions.length) {
      return res.json({ success: false, message: "No race sessions found." });
    }

    // Sort to get the latest race by date
    const latest = sessions.sort((a, b) => new Date(b.date_end) - new Date(a.date_end))[0];
    const meetingKey = latest.meeting_key;

    // Get driver results from the latest race
    const driversRes = await fetch(`https://api.openf1.org/v1/drivers?meeting_key=${meetingKey}`);
    const drivers = await driversRes.json();

    const positionsRes = await fetch(`https://api.openf1.org/v1/position?meeting_key=${meetingKey}`);
    const positions = await positionsRes.json();

    // Combine race data
    const latestPositions = positions
      .filter((p) => p.position_display_order === 1)
      .map((p) => {
        const driver = drivers.find((d) => d.driver_number === p.driver_number);
        return {
          name: driver?.name || "Unknown",
          team: driver?.team_name || "N/A",
          position: p.position,
        };
      });

    res.json({
      success: true,
      race: {
        name: latest.meeting_name,
        location: latest.circuit_short_name,
        date: latest.date_end,
        results: latestPositions.slice(0, 5), // top 5 drivers
      },
    });
  } catch (err) {
    console.error("OpenF1 race fetch error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch latest race data." });
  }
});

// Fetch latest Sky Sports F1 news
router.get("/news", async (req, res) => {
  try {
    const rssUrl = "https://www.skysports.com/rss/12040";
    const response = await fetch(rssUrl);
    const xmlText = await response.text();

    let json = {};
    await parseString(xmlText, (err, result) => {
      if (err) throw err;
      json = result;
    });

    const items =
      json.rss?.channel?.[0]?.item?.map((i) => ({
        title: i.title?.[0] || "No title",
        link: i.link?.[0] || "#",
        pubDate: i.pubDate?.[0] || "",
        description: i.description?.[0] || "",
      })) || [];

    res.json({ success: true, articles: items.slice(0, 5) });
  } catch (err) {
    console.error("Sky RSS error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch F1 news." });
  }
});

export default router;
