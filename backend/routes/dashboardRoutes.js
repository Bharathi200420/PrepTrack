
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    updateDailyGoal
} = require("../controllers/dashboardController");

const protect = require("../middleware/authMiddleware");

// Protect all dashboard routes
router.use(protect);

// Get dashboard statistics
router.get("/stats", getDashboardStats);

// Update daily goal
router.put("/daily-goal", updateDailyGoal);

module.exports = router;
