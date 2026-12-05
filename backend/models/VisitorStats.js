
const mongoose = require("mongoose");

const visitorStatsSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: "ward02-visitors",
    },

    totalVisitors: {
      type: Number,
      default: 0,
    },

    todayVisitors: {
      type: Number,
      default: 0,
    },

    todayDate: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("VisitorStats", visitorStatsSchema);
