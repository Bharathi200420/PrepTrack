
const express = require("express");
const router = express.Router();

const {
    addDrive,
    getDrives,
    updateDrive,
    deleteDrive
} = require("../controllers/driveController");

const protect = require("../middleware/authMiddleware");

// Protect all drive routes
router.use(protect);

// Add a company drive
router.post("/", addDrive);

// Get all company drives
router.get("/", getDrives);

// Update a company drive
router.put("/:id", updateDrive);

// Delete a company drive
router.delete("/:id", deleteDrive);

module.exports = router;
