
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Event = require("../models/Event");
const authMiddleware = require("../middleware/authMiddleware");

// Validate uploaded media
function validateMedia(media, fieldName) {
  if (media === null && fieldName === "cover") return null;

  if (!Array.isArray(media) && fieldName !== "cover") {
    throw new Error(`${fieldName} must be an array`);
  }

  const items = fieldName === "cover" ? [media] : media;

  for (const item of items) {
    if (
      !item ||
      typeof item.url !== "string" ||
      typeof item.publicId !== "string" ||
      !["image", "video"].includes(item.resourceType)
    ) {
      throw new Error(`Invalid ${fieldName} media`);
    }
  }

  return media;
}

// Public: Get published events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find({ isPublished: true })
      .sort({ date: 1, createdAt: -1 })
      .lean();

    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch events",
    });
  }
});

// Admin: Get all events
router.get("/admin", authMiddleware, async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch events",
    });
  }
});

// Admin: Create event
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      title,
      description = "",
      date = "",
      time = "",
      location = "",
      cover = null,
      photos = [],
      videos = [],
      isPublished = false,
    } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Event title is required",
      });
    }

    if (
      typeof description !== "string" ||
      typeof date !== "string" ||
      typeof time !== "string" ||
      typeof location !== "string" ||
      typeof isPublished !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event data",
      });
    }

    validateMedia(cover, "cover");
    validateMedia(photos, "photos");
    validateMedia(videos, "videos");

    const event = await Event.create({
      title: title.trim(),
      description,
      date,
      time,
      location,
      cover,
      photos,
      videos,
      isPublished,
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create event",
    });
  }
});

// Admin: Update event
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "date",
      "time",
      "location",
      "cover",
      "photos",
      "videos",
      "isPublished",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event title",
      });
    }

    for (const field of ["description", "date", "time", "location"]) {
      if (
        updates[field] !== undefined &&
        typeof updates[field] !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field}`,
        });
      }
    }

    if (
      updates.isPublished !== undefined &&
      typeof updates.isPublished !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid publish status",
      });
    }

    if (updates.title) updates.title = updates.title.trim();

    if (updates.cover !== undefined) {
      validateMedia(updates.cover, "cover");
    }

    if (updates.photos !== undefined) {
      validateMedia(updates.photos, "photos");
    }

    if (updates.videos !== undefined) {
      validateMedia(updates.videos, "videos");
    }

    const event = await Event.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update event",
    });
  }
});

// Admin: Delete event
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete event",
    });
  }
});

module.exports = router;
