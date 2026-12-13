
const mongoose = require("mongoose");
const Problem = require("../models/Problem");
const User = require("../models/User");
const MockTest = require("../models/MockTest");

// Convert a date into YYYY-MM-DD using server's local date.
const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Calculate daily solving streaks.
const calculateStreaks = (dates) => {
    const uniqueDates = [
        ...new Set(dates.map(date => getDateKey(date)))
    ].sort();

    if (uniqueDates.length === 0) {
        return {
            currentStreak: 0,
            longestStreak: 0,
            activeDays: 0
        };
    }

    const dateSet = new Set(uniqueDates);

    let longestStreak = 1;
    let tempStreak = 1;

    for (let i = 1; i < uniqueDates.length; i++) {
        const previousDate = new Date(
            `${uniqueDates[i - 1]}T00:00:00Z`
        );

        const currentDate = new Date(
            `${uniqueDates[i]}T00:00:00Z`
        );

        const difference =
            (currentDate - previousDate) /
            (1000 * 60 * 60 * 24);

        if (difference === 1) {
            tempStreak++;
        } else {
            tempStreak = 1;
        }

        longestStreak = Math.max(
            longestStreak,
            tempStreak
        );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let currentStreak = 0;

    let checkDate = dateSet.has(getDateKey(today))
        ? today
        : yesterday;

    while (dateSet.has(getDateKey(checkDate))) {
        currentStreak++;

        checkDate = new Date(checkDate);
        checkDate.setDate(checkDate.getDate() - 1);
    }

    return {
        currentStreak,
        longestStreak,
        activeDays: uniqueDates.length
    };
};

// Find the date when the user first completed 7 consecutive days.
const getSevenDayAchievementDate = (dates) => {
    const uniqueDates = [
        ...new Set(dates.map(date => getDateKey(date)))
    ].sort();

    let streak = 0;
    let previousDate = null;

    for (const dateKey of uniqueDates) {
        const currentDate = new Date(
            `${dateKey}T00:00:00Z`
        );

        if (previousDate) {
            const difference =
                (currentDate - previousDate) /
                (1000 * 60 * 60 * 24);

            streak = difference === 1 ? streak + 1 : 1;
        } else {
            streak = 1;
        }

        if (streak === 7) {
            return new Date(`${dateKey}T00:00:00`);
        }

        previousDate = currentDate;
    }

    return null;
};


// Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get user's daily goal.
        const user = await User.findById(userId)
            .select("dailyGoal");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const dailyGoal = user.dailyGoal || 3;

        // Today's date range.
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        // Problems solved today.
        const todaySolved = await Problem.countDocuments({
            user: userId,
            status: "Solved",
            solvedAt: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        const remainingToday = Math.max(
            dailyGoal - todaySolved,
            0
        );

        const dailyProgress = Math.min(
            Math.round((todaySolved / dailyGoal) * 100),
            100
        );

        const goalCompleted = todaySolved >= dailyGoal;

        // Get all solved dates for streak calculation.
        const solvedProblems = await Problem.find({
            user: userId,
            status: "Solved",
            solvedAt: {
                $ne: null
            }
        })
            .select("solvedAt")
            .lean();

        const solvedDates = solvedProblems.map(
            problem => problem.solvedAt
        );

        const streakStats = calculateStreaks(solvedDates);

        // Total problems.
        const totalProblems = await Problem.countDocuments({
            user: userId
        });

        // Problems by difficulty.
        const easyProblems = await Problem.countDocuments({
            user: userId,
            difficulty: "Easy"
        });

        const mediumProblems = await Problem.countDocuments({
            user: userId,
            difficulty: "Medium"
        });

        const hardProblems = await Problem.countDocuments({
            user: userId,
            difficulty: "Hard"
        });

        // Problems by status.
        const solvedCount = await Problem.countDocuments({
            user: userId,
            status: "Solved"
        });

        const attemptedProblems = await Problem.countDocuments({
            user: userId,
            status: "Attempted"
        });

        const revisitProblems = await Problem.countDocuments({
            user: userId,
            status: "Revisit"
        });

        // Due revisions.
        const dueRevisions = await Problem.countDocuments({
            user: userId,
            nextRevisionDate: {
                $ne: null,
                $lte: new Date()
            }
        });

        // Topic-wise progress.
        const topicProgress = await Problem.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $group: {
                    _id: "$topic",
                    total: {
                        $sum: 1
                    },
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
                $sort: {
                    total: -1
                }
            }
        ]);

        // =====================================
        // MILESTONES AND BADGES
        // =====================================

        // First 50 solved problems.
        const fiftiethSolvedProblem = solvedCount >= 50
            ? await Problem.find({
                user: userId,
                status: "Solved"
            })
                .sort({
                    solvedAt: 1,
                    createdAt: 1
                })
                .skip(49)
                .limit(1)
                .select("solvedAt createdAt")
                .lean()
            : [];

        const first50EarnedAt = fiftiethSolvedProblem.length > 0
            ? (
                fiftiethSolvedProblem[0].solvedAt ||
                fiftiethSolvedProblem[0].createdAt
            )
            : null;

        // Seven-day solving streak.
        const sevenDayEarnedAt =
            getSevenDayAchievementDate(solvedDates);

        // First mock test with score above 80%.
        const firstHighScoreTest = await MockTest.findOne({
            user: userId,
            score: {
                $gt: 80
            }
        })
            .sort({
                testDate: 1,
                createdAt: 1
            })
            .select("testDate createdAt")
            .lean();

        const badges = [
            {
                id: "first-50-problems",
                title: "First 50 Problems",
                description: "Solve 50 coding problems.",
                earned: solvedCount >= 50,
                progress: Math.min(solvedCount, 50),
                target: 50,
                earnedAt: first50EarnedAt
            },
            {
                id: "seven-day-streak",
                title: "7-Day Streak",
                description: "Solve problems for 7 consecutive days.",
                earned: Boolean(sevenDayEarnedAt),
                progress: Math.min(
                    streakStats.longestStreak,
                    7
                ),
                target: 7,
                earnedAt: sevenDayEarnedAt
            },
            {
                id: "first-mock-above-80",
                title: "First Mock Above 80%",
                description: "Score above 80% in a mock test.",
                earned: Boolean(firstHighScoreTest),
                progress: firstHighScoreTest ? 1 : 0,
                target: 1,
                earnedAt: firstHighScoreTest
                    ? (
                        firstHighScoreTest.testDate ||
                        firstHighScoreTest.createdAt
                    )
                    : null
            }
        ];

        // Send dashboard statistics.
        return res.status(200).json({
            totalProblems,

            difficulty: {
                easy: easyProblems,
                medium: mediumProblems,
                hard: hardProblems
            },

            status: {
                solved: solvedCount,
                attempted: attemptedProblems,
                revisit: revisitProblems
            },

            dueRevisions,
            topicProgress,

            // Daily Goal Statistics.
            dailyGoal,
            todaySolved,
            remainingToday,
            dailyProgress,
            goalCompleted,

            // Streak Statistics.
            currentStreak: streakStats.currentStreak,
            longestStreak: streakStats.longestStreak,
            activeDays: streakStats.activeDays,

            // Milestones and Badges.
            badges,
            earnedBadges: badges.filter(
                badge => badge.earned
            ).length
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// Update Daily Goal
const updateDailyGoal = async (req, res) => {
    try {
        const { dailyGoal } = req.body;

        if (
            !Number.isInteger(dailyGoal) ||
            dailyGoal < 1 ||
            dailyGoal > 100
        ) {
            return res.status(400).json({
                message: "Daily goal must be a whole number between 1 and 100."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { dailyGoal },
            {
                new: true,
                runValidators: true
            }
        ).select("dailyGoal");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        return res.status(200).json({
            message: "Daily goal updated successfully.",
            dailyGoal: user.dailyGoal
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getDashboardStats,
    updateDailyGoal
};
