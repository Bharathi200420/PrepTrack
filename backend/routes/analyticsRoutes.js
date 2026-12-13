
const express = require("express");
const router = express.Router();

const {
    getAnalytics
} = require("../controllers/analyticsController");

const protect = require("../middleware/authMiddleware");

// Protect analytics routes
router.use(protect);

// Get analytics data
router.get("/", getAnalytics);

module.exports = router;
