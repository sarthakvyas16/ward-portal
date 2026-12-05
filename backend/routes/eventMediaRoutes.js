
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const cloudinary = require("../cloudinary");
const authMiddleware = require("../middleware/authMiddleware");

const uploadDir = path.join(__dirname, "../temp_uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`
    );
  },
});

const fileFilter = (req, file, cb) => {
  const isImage = file.mimetype.startsWith("image/");
  const isVideo = file.mimetype.startsWith("video/");

  if (isImage || isVideo) {
    cb(null, true);
  } else {
    cb(new Error("Only images and videos are allowed"));
  }
};

// No application-level file size or file count limit
const upload = multer({
  storage,
  fileFilter,
});

// POST /api/event-media/upload
router.post(
  "/upload",
  authMiddleware,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "Upload error",
        });
      }

      next();
    });
  },
  async (req, res) => {
    const tempFilePath = req.file?.path;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      const isVideo = req.file.mimetype.startsWith("video/");

      const result = await cloudinary.uploader.upload(tempFilePath, {
        folder: "ward-portal/events",
        resource_type: isVideo ? "video" : "image",
        timeout: 600000,
      });

      return res.status(200).json({
        success: true,
        message: "Event media uploaded successfully",
        media: {
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format,
          originalName: req.file.originalname,
          size: req.file.size,
        },
      });
    } catch (error) {
      console.error("Event media upload error:", error);

      return res.status(500).json({
        success: false,
        message: error.message || "Event media upload failed",
      });
    } finally {
      if (tempFilePath && fs.existsSync(tempFilePath)) {
        fs.unlink(tempFilePath, (err) => {
          if (err) console.error("Temporary file cleanup failed:", err);
        });
      }
    }
  }
);

// POST /api/event-media/delete
router.post("/delete", authMiddleware, async (req, res) => {
  try {
    const { publicId, resourceType } = req.body;

    if (!publicId || !resourceType) {
      return res.status(400).json({
        success: false,
        message: "publicId and resourceType are required",
      });
    }

    if (!["image", "video"].includes(resourceType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media resource type",
      });
    }

    if (!publicId.startsWith("ward-portal/events/")) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized media deletion",
      });
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });

    if (result.result !== "ok" && result.result !== "not found") {
      return res.status(500).json({
        success: false,
        message: "Cloudinary deletion failed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event media deleted successfully",
    });
  } catch (error) {
    console.error("Event media deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Event media deletion failed",
    });
  }
});

module.exports = router;
