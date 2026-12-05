
const mongoose = require("mongoose");

const familyRegistrationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    normalizedName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
    },

    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },

    age: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },

    consent: {
      type: Boolean,
      required: true,
      validate: {
        validator: (value) => value === true,
        message: "Consent is required.",
      },
    },
  },
  {
    timestamps: true,
  }
);

familyRegistrationSchema.index(
  { normalizedName: 1, mobile: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "FamilyRegistration",
  familyRegistrationSchema
);
