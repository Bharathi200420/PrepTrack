
const Problem = require("../models/Problem");

// Get Analytics Data
const getAnalytics = async (req, res) => {
    try {
        const userId = req.user.id;

        // Total problems
        const totalProblems = await Problem.countDocuments({
            user: userId
        });

        // Difficulty-wise statistics
        const difficultyStats = await Problem.aggregate([
            {
                $match: {
                    user: new (require("mongoose")).Types.ObjectId(userId)
                }
            },
            {
                $group: {
                    _id: "$difficulty",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Topic-wise statistics
        const topicStats = await Problem.aggregate([
            {
                $match: {
                    user: new (require("mongoose")).Types.ObjectId(userId)
                }
            },
            {
                $group: {
                    _id: "$topic",
                    total: { $sum: 1 },
                    solved: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Solved"] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);

        // Total revisions completed
        const revisionStats = await Problem.aggregate([
            {
                $match: {
                    user: new (require("mongoose")).Types.ObjectId(userId)
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevisions: { $sum: "$revisionCount" }
                }
            }
        ]);

        // Weekly activity (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const weeklyActivity = await Problem.aggregate([
            {
                $match: {
                    user: new (require("mongoose")).Types.ObjectId(userId),
                    createdAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$createdAt"
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        res.status(200).json({
            totalProblems,
            difficultyStats,
            topicStats,
            totalRevisions: revisionStats[0]?.totalRevisions || 0,
            weeklyActivity
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAnalytics
};
