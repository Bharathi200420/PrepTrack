
const Problem = require("../models/Problem");

// Get problems due for revision
const getDueRevisions = async (req, res) => {
    try {
        const problems = await Problem.find({
            user: req.user.id,
            nextRevisionDate: { $lte: new Date() }
        }).sort({ nextRevisionDate: 1 });

        res.status(200).json({
            count: problems.length,
            problems
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Record a revision and maintain revision history
const reviewProblem = async (req, res) => {
    try {
        const { rating } = req.body;

        if (!["Hard", "Okay", "Easy"].includes(rating)) {
            return res.status(400).json({
                message: "Rating must be Hard, Okay, or Easy"
            });
        }

        const problem = await Problem.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!problem) {
            return res.status(404).json({
                message: "Problem not found"
            });
        }

        // Revision intervals in days
        const intervals = [1, 3, 7, 14];

        const currentRevisionCount = Number(problem.revisionCount) || 0;
        const nextRevisionCount = currentRevisionCount + 1;

        let nextInterval;

        if (rating === "Hard") {
            nextInterval = 1;
        } else if (rating === "Okay") {
            nextInterval = intervals[
                Math.min(currentRevisionCount, intervals.length - 1)
            ];
        } else {
            nextInterval = 14;
        }

        const now = new Date();
        const nextDate = new Date(now);

        nextDate.setDate(nextDate.getDate() + nextInterval);

        // Update revision details
        problem.lastReviewedAt = now;
        problem.revisionCount = nextRevisionCount;
        problem.revisionInterval = nextInterval;
        problem.nextRevisionDate = nextDate;

        // Add revision history entry
        if (!Array.isArray(problem.revisionHistory)) {
            problem.revisionHistory = [];
        }

        problem.revisionHistory.push({
            reviewedAt: now,
            revisionNumber: nextRevisionCount
        });

        await problem.save();

        res.status(200).json({
            message: "Revision recorded successfully",
            nextRevisionDate: nextDate,
            revisionCount: problem.revisionCount,
            revisionHistory: problem.revisionHistory,
            problem
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDueRevisions,
    reviewProblem
};
