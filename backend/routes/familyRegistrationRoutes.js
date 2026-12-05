
const express = require("express");
const router = express.Router();

const FamilyRegistration = require("../models/FamilyRegistration");
const authMiddleware = require("../middleware/authMiddleware");

// Calculate age using date of birth
const calculateAge = (dob) => {
  const birthDate = new Date(`${dob}T00:00:00`);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

// Submit family registration
router.post("/", async (req, res) => {
  try {
    const { name, mobile, gender, dob, consent } = req.body;

    if (!name || !mobile || !gender || !dob) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanMobile = String(mobile).trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    if (!["Male", "Female", "Other"].includes(gender)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid gender.",
      });
    }

    // Validate DOB format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth.",
      });
    }

    const birthDate = new Date(`${dob}T00:00:00`);

    if (
      Number.isNaN(birthDate.getTime()) ||
      birthDate.toISOString().slice(0, 10) !== dob
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth.",
      });
    }

    if (birthDate > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Date of birth cannot be in the future.",
      });
    }

    const age = calculateAge(dob);

    if (age < 1 || age > 120) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth.",
      });
    }

    if (consent !== true) {
      return res.status(400).json({
        success: false,
        message: "Please provide your consent before submitting.",
      });
    }

    const normalizedName = cleanName.toLowerCase();

    // Same name + same mobile = duplicate
    const existing = await FamilyRegistration.findOne({
      normalizedName,
      mobile: cleanMobile,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This name and mobile number are already registered.",
      });
    }

    const registration = await FamilyRegistration.create({
      name: cleanName,
      normalizedName,
      mobile: cleanMobile,
      gender,
      age,
      consent: true,
    });

    return res.status(201).json({
      success: true,
      message: "Registration submitted successfully!",
      registrationId: registration._id,
      age,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This person is already registered.",
      });
    }

    console.error("Family Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});

// Get all registrations - Admin only
router.get("/admin", authMiddleware, async (req, res) => {
  try {
    const registrations = await FamilyRegistration.find()
      .select("name mobile gender age createdAt")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      registrations,
    });

  } catch (error) {
    console.error("Fetch Family Registrations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch registrations.",
    });
  }
});

module.exports = router;
