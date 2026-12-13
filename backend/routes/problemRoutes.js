
const express = require("express");
const router = express.Router();

const {
    addProblem,
    getProblems,
    updateProblem,
    deleteProblem,
    reviewProblem,
    getRevisionReminders,
    getRevisionHistory
} = require("../controllers/problemController");

const protect = require("../middleware/authMiddleware");

// Protect all problem routes
router.use(protect);

// Add a problem
router.post("/", addProblem);

// Get all problems
router.get("/", getProblems);

// Get revision reminders
router.get("/revision-reminders", getRevisionReminders);

// Get revision history for a specific problem
router.get("/:id/revision-history", getRevisionHistory);

// Mark a problem as reviewed
router.put("/:id/review", reviewProblem);

// Update a problem
router.put("/:id", updateProblem);

// Delete a problem
router.delete("/:id", deleteProblem);

module.exports = router;
