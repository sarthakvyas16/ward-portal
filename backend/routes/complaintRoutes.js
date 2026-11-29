
const express = require("express");
const router = express.Router();

const Complaint = require("../models/Complaint");
const Counter = require("../models/Counter");
const authMiddleware = require("../middleware/authMiddleware");

// Generate unique application number
async function generateApplicationNumber() {
  const year = new Date().getFullYear();
  const counterId = `complaint-${year}`;

  let counter;

  try {
    counter = await Counter.findOneAndUpdate(
      { _id: counterId },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
  } catch (error) {
    // Retry if two requests try to create the first counter simultaneously
    if (error.code !== 11000) throw error;

    counter = await Counter.findOneAndUpdate(
      { _id: counterId },
      { $inc: { seq: 1 } },
      { new: true }
    );
  }

  return `WARD-${year}-${String(counter.seq).padStart(4, "0")}`;
}

// PUBLIC: Submit complaint
router.post("/", async (req, res) => {
  try {
    const {
  name,
  phone,
  category,
  address,
  description,
  attachments = [],
} = req.body;

    if (!name || !phone || !category || !address) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, category and address are required.",
      });
    }

    if (!/^\d{10}$/.test(String(phone).trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number.",
      });
    }

    if (!Array.isArray(attachments)) {
      return res.status(400).json({
        success: false,
        message: "Attachments must be an array.",
      });
    }

    if (attachments.length > 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum 5 attachments are allowed.",
      });
    }

    const validTypes = ["image", "video", "audio"];

    const safeAttachments = attachments.map((file) => {
      if (
        !file ||
        !file.url ||
        !validTypes.includes(file.resourceType) ||
        !/^https:\/\//i.test(file.url)
      ) {
        throw new Error("Invalid attachment details.");
      }

      return {
        url: file.url,
        publicId: file.publicId || "",
        resourceType: file.resourceType,
        format: file.format || "",
        originalName: file.originalName || "",
      };
    });

    const applicationNumber = await generateApplicationNumber();

    const complaint = await Complaint.create({
      applicationNumber,
      name: String(name).trim(),
      phone: String(phone).trim(),
      category,
      address: String(address).trim(),
      description: description || "",
      attachments: safeAttachments,
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully.",
      applicationNumber: complaint.applicationNumber,
      complaint,
    });
  } catch (error) {
    console.error("Complaint submission error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Complaint submission failed.",
    });
  }
});

// PUBLIC: Track complaint using application number
router.get("/track/:applicationNumber", async (req, res) => {
  try {
    const applicationNumber = req.params.applicationNumber
      .trim()
      .toUpperCase();

    const complaint = await Complaint.findOne({ applicationNumber }).select(
      "applicationNumber category address description attachments status adminRemarks createdAt updatedAt"
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found. Please check your application number.",
      });
    }

    return res.json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error("Complaint tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to track complaint.",
    });
  }
});

// ADMIN: Get all complaints
router.get("/admin", authMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({
      success: true,
      complaints,
    });
  } catch (error) {
    console.error("Admin complaint list error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load complaints.",
    });
  }
});

// ADMIN: Update complaint status or remarks
router.patch("/:applicationNumber", authMiddleware, async (req, res) => {
  try {
    const { status, adminRemarks } = req.body;

    const allowedStatuses = ["Pending", "In Progress", "Resolved"];

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status.",
      });
    }

    if (status === undefined && adminRemarks === undefined) {
      return res.status(400).json({
        success: false,
        message: "Nothing to update.",
      });
    }

    const updates = {};

    if (status !== undefined) updates.status = status;
    if (adminRemarks !== undefined) updates.adminRemarks = adminRemarks;

    const complaint = await Complaint.findOneAndUpdate(
      {
        applicationNumber: req.params.applicationNumber
          .trim()
          .toUpperCase(),
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    return res.json({
      success: true,
      message: "Complaint updated successfully.",
      complaint,
    });
  } catch (error) {
    console.error("Complaint update error:", error);

    return res.status(500).json({
      success: false,
      message: "Complaint update failed.",
    });
  }
});

module.exports = router;
