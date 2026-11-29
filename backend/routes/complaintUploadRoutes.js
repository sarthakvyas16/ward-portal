
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const cloudinary = require("../cloudinary");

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
  const allowed =
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/") ||
    file.mimetype.startsWith("audio/");

  if (allowed) {
    cb(null, true);
  } else {
    cb(new Error("Only image, video and audio files are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 1,
  },
});

router.post("/upload", (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "File cannot exceed 100MB",
        });
      }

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
}, async (req, res) => {
  const tempFilePath = req.file?.path;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file selected",
      });
    }

    const mime = req.file.mimetype;

    const resourceType = mime.startsWith("image/")
      ? "image"
      : mime.startsWith("video/")
      ? "video"
      : "audio";

    const maxSize =
      resourceType === "image"
        ? 15 * 1024 * 1024
        : 100 * 1024 * 1024;

    if (req.file.size > maxSize) {
      return res.status(413).json({
        success: false,
        message: resourceType === "image"
          ? "Photo cannot exceed 15MB"
          : "Video or audio cannot exceed 100MB",
      });
    }

    const result = await cloudinary.uploader.upload(tempFilePath, {
      folder: "ward-portal/complaints",
      resource_type: resourceType === "audio" ? "video" : resourceType,
      timeout: 120000,
    });

    return res.status(200).json({
      success: true,
      message: "Complaint attachment uploaded successfully",
      media: {
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type,
        format: result.format,
        originalName: req.file.originalname,
        size: req.file.size,
      },
    });
  } 
  
 catch (error) {
  console.error("========== CLOUDINARY UPLOAD ERROR ==========");
  console.error("Error name:", error.name);
  console.error("Error message:", error.message);
  console.error("Error details:", error);
  console.error("==========================================");

  return res.status(500).json({
    success: false,
    message: error.message || "Complaint attachment upload failed",
  });
} finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.unlink(tempFilePath, (err) => {
        if (err) console.error("Temp file cleanup error:", err);
      });
    }
  }
});

module.exports = router;
