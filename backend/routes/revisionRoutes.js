
const express = require("express");
const router = express.Router();

const {
    getDueRevisions,
    reviewProblem
} = require("../controllers/revisionController");

const protect = require("../middleware/authMiddleware");

// Protect all revision routes
router.use(protect);

// Get problems due for revision
router.get("/due", getDueRevisions);

// Submit revision rating
router.post("/:id/review", reviewProblem);

module.exports = router;
