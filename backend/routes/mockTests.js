
const express = require("express");
const router = express.Router();

const {
    addMockTest,
    getMockTests,
    updateMockTest,
    deleteMockTest
} = require("../controllers/mockTestController");

const protect = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// Add a mock test
router.post("/", addMockTest);

// Get all mock tests
router.get("/", getMockTests);

// Update a mock test
router.put("/:id", updateMockTest);

// Delete a mock test
router.delete("/:id", deleteMockTest);

module.exports = router;
