
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes
const authRoutes = require("./routes/authRoutes");
const problemRoutes = require("./routes/problemRoutes");
const revisionRoutes = require("./routes/revisionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const driveRoutes = require("./routes/driveRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const mockTestRoutes = require("./routes/mockTests");

// Authentication
app.use("/api/auth", authRoutes);

// Problem Tracking
app.use("/api/problems", problemRoutes);

// Spaced Repetition
app.use("/api/revisions", revisionRoutes);

// Dashboard
app.use("/api/dashboard", dashboardRoutes);

// Company Drives
app.use("/api/drives", driveRoutes);

// Analytics
app.use("/api/analytics", analyticsRoutes);

// Mock Test Scores
app.use("/api/mock-tests", mockTestRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("PrepTrack API is Running!");
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
