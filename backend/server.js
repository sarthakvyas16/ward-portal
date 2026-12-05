const authRoutes = require("./routes/authRoutes");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./db");
const wardTeamRoutes = require("./routes/wardTeamRoutes");
const mediaRoutes = require("./routes/mediaRoutes");
const developmentRoutes = require("./routes/developmentRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const complaintUploadRoutes = require("./routes/complaintUploadRoutes");
const visitorRoutes = require("./routes/visitorRoutes");
const eventRoutes = require("./routes/eventRoutes");
const eventMediaRoutes = require("./routes/eventMediaRoutes");
console.log("EVENT ROUTES LOADED:", typeof eventRoutes);
const familyRegistrationRoutes = require("./routes/familyRegistrationRoutes");
console.log("FAMILY ROUTE FILE:", typeof familyRegistrationRoutes);


const app = express();

app.use(cors());

// Increased limit for Base64 member photos
app.use(express.json({ limit: "15mb" }));

app.use("/api/ward-team", wardTeamRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/development", developmentRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/complaint-media", complaintUploadRoutes);
app.use("/api/visitors", visitorRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/event-media", eventMediaRoutes);
app.use("/api/family-registration", familyRegistrationRoutes);
app.get("/api/family-test", (req, res) => {
  res.json({
    success: true,
    message: "Family registration route working",
  });
});

app.listen(PORT, () => {
  console.log("FAMILY TEST ROUTE REGISTERED");
  console.log(`Server running on port ${PORT}`);
});


app.get("/api/events-test", (req, res) => {
  res.json({ success: true, message: "Events route working" });
});



app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Ward Portal Backend is running!",
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});