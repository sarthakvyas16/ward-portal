
const express = require("express");
const router = express.Router();

const VisitorStats = require("../models/VisitorStats");

// Register a new visit
router.post("/visit", async (req, res) => {
  try {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const stats = await VisitorStats.findOneAndUpdate(
      { _id: "ward02-visitors" },
      [
        {
          $set: {
            totalVisitors: {
              $add: [{ $ifNull: ["$totalVisitors", 0] }, 1],
            },
            todayVisitors: {
              $cond: [
                { $eq: ["$todayDate", today] },
                { $add: [{ $ifNull: ["$todayVisitors", 0] }, 1] },
                1,
              ],
            },
            todayDate: today,
          },
        },
      ],
      {
        new: true,
        upsert: true,
        updatePipeline: true,
      }
    );

    res.json({
      success: true,
      totalVisitors: stats.totalVisitors,
      todayVisitors: stats.todayVisitors,
    });
  } catch (error) {
    console.error("Visitor Count Error:", error);

    res.status(500).json({
      success: false,
      message: "Visitor count update failed",
    });
  }
});

// Get visitor statistics
router.get("/stats", async (req, res) => {
  try {
    const stats = await VisitorStats.findById("ward02-visitors");

    res.json({
      success: true,
      totalVisitors: stats?.totalVisitors || 0,
      todayVisitors: stats?.todayVisitors || 0,
    });
  } catch (error) {
    console.error("Visitor Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Could not fetch visitor statistics",
    });
  }
});

module.exports = router;
