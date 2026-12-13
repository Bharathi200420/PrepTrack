
const Problem = require("../models/Problem");

// Add a new problem
const addProblem = async (req, res) => {
    try {
        const {
            title,
            platform,
            problemLink,
            topic,
            difficulty,
            status,
            notes
        } = req.body;

        if (!title || !topic || !difficulty) {
            return res.status(400).json({
                message: "Title, topic, and difficulty are required."
            });
        }

        const problemStatus = status || "Solved";

        const problem = await Problem.create({
            user: req.user.id,
            title,
            platform,
            problemLink,
            topic,
            difficulty,
            status: problemStatus,
            solvedAt: problemStatus === "Solved" ? new Date() : null,
            notes,
            nextRevisionDate: new Date(
                Date.now() + 24 * 60 * 60 * 1000
            )
        });

        res.status(201).json({
            message: "Problem added successfully",
            problem
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all problems belonging to the logged-in user
const getProblems = async (req, res) => {
    try {
        const problems = await Problem.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json(problems);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update a problem
const updateProblem = async (req, res) => {
    try {
        const problem = await Problem.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!problem) {
            return res.status(404).json({
                message: "Problem not found"
            });
        }

        const allowedFields = [
            "title",
            "platform",
            "problemLink",
            "topic",
            "difficulty",
            "status",
            "notes",
            "nextRevisionDate",
            "lastReviewedAt",
            "revisionCount",
            "revisionInterval"
        ];

        const previousStatus = problem.status;

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                problem[field] = req.body[field];
            }
        });

        // Record the date when the problem becomes solved
        if (
            req.body.status !== undefined &&
            req.body.status !== previousStatus
        ) {
            if (req.body.status === "Solved") {
                problem.solvedAt = new Date();
            } else {
                problem.solvedAt = null;
            }
        }

        await problem.save();

        res.status(200).json({
            message: "Problem updated successfully",
            problem
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete a problem
const deleteProblem = async (req, res) => {
    try {
        const problem = await Problem.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!problem) {
            return res.status(404).json({
                message: "Problem not found"
            });
        }

        res.status(200).json({
            message: "Problem deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Mark a problem as reviewed and save revision history
const reviewProblem = async (req, res) => {
    try {
        const problem = await Problem.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!problem) {
            return res.status(404).json({
                message: "Problem not found"
            });
        }

        const reviewedAt = new Date();

        const nextRevisionCount =
            (Number(problem.revisionCount) || 0) + 1;

        const revisionInterval = Math.max(
            1,
            Number(problem.revisionInterval) || 1
        );

        const nextRevisionDate = new Date(reviewedAt);

        nextRevisionDate.setDate(
            nextRevisionDate.getDate() + revisionInterval
        );

        problem.lastReviewedAt = reviewedAt;
        problem.revisionCount = nextRevisionCount;
        problem.nextRevisionDate = nextRevisionDate;

        // Save revision history
        problem.revisionHistory.push({
            reviewedAt,
            revisionNumber: nextRevisionCount
        });

        await problem.save();

        res.status(200).json({
            message: "Problem reviewed successfully",
            problem
        });

    } catch (error) {
        console.error("Review Problem Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

// Get smart revision reminders
const getRevisionReminders = async (req, res) => {
    try {
        const now = new Date();

        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);

        const upcomingEnd = new Date(todayStart);
        upcomingEnd.setDate(upcomingEnd.getDate() + 4);

        const problems = await Problem.find({
            user: req.user.id,
            nextRevisionDate: {
                $ne: null,
                $lt: upcomingEnd
            }
        }).sort({ nextRevisionDate: 1 });

        const reminders = problems.map((problem) => {
            const revisionDate = new Date(problem.nextRevisionDate);

            let reminderStatus;

            if (revisionDate < todayStart) {
                reminderStatus = "Overdue";
            } else if (revisionDate < upcomingEnd) {
                reminderStatus = "Upcoming";

                if (
                    revisionDate.getFullYear() === todayStart.getFullYear() &&
                    revisionDate.getMonth() === todayStart.getMonth() &&
                    revisionDate.getDate() === todayStart.getDate()
                ) {
                    reminderStatus = "Due Today";
                }
            }

            return {
                ...problem.toObject(),
                reminderStatus
            };
        });

        res.status(200).json({
            totalReminders: reminders.length,
            overdue: reminders.filter(
                (item) => item.reminderStatus === "Overdue"
            ).length,
            dueToday: reminders.filter(
                (item) => item.reminderStatus === "Due Today"
            ).length,
            upcoming: reminders.filter(
                (item) => item.reminderStatus === "Upcoming"
            ).length,
            reminders
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get revision history for a specific problem
const getRevisionHistory = async (req, res) => {
    try {
        const problem = await Problem.findOne({
            _id: req.params.id,
            user: req.user.id
        }).select(
            "title revisionHistory revisionCount lastReviewedAt"
        );

        if (!problem) {
            return res.status(404).json({
                message: "Problem not found"
            });
        }

        const history = (problem.revisionHistory || [])
            .slice()
            .sort(
                (a, b) =>
                    new Date(b.reviewedAt) - new Date(a.reviewedAt)
            );

        res.status(200).json({
            problemTitle: problem.title,
            totalRevisions: problem.revisionCount || 0,
            lastReviewedAt: problem.lastReviewedAt,
            history
        });

    } catch (error) {
        console.error("Get Revision History Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addProblem,
    getProblems,
    updateProblem,
    deleteProblem,
    reviewProblem,
    getRevisionReminders,
    getRevisionHistory
};
