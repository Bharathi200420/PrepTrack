
const mongoose = require("mongoose");
const MockTest = require("../models/MockTest");

// Get the logged-in user's ID
const getUserId = (req) => {
    return req.user?._id || req.user?.id || req.user?.userId;
};

// Add a mock test
const addMockTest = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { testName, score, testDate } = req.body;

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required."
            });
        }

        if (!testName || !testName.trim() || score === undefined || score === null || score === "") {
            return res.status(400).json({
                message: "Test name and score are required."
            });
        }

        const numericScore = Number(score);

        if (
            !Number.isFinite(numericScore) ||
            numericScore < 0 ||
            numericScore > 100
        ) {
            return res.status(400).json({
                message: "Score must be between 0 and 100."
            });
        }

        const mockTest = await MockTest.create({
            user: userId,
            testName: testName.trim(),
            score: numericScore,
            ...(testDate ? { testDate } : {})
        });

        return res.status(201).json({
            message: "Mock test added successfully.",
            mockTest
        });

    } catch (error) {
        console.error("Add mock test error:", error);

        return res.status(500).json({
            message: "Unable to add mock test."
        });
    }
};

// Get all mock tests for the logged-in user
const getMockTests = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required."
            });
        }

        const mockTests = await MockTest.find({
            user: userId
        }).sort({
            testDate: -1,
            createdAt: -1
        });

        return res.status(200).json(mockTests);

    } catch (error) {
        console.error("Get mock tests error:", error);

        return res.status(500).json({
            message: "Unable to fetch mock tests."
        });
    }
};

// Update a mock test
const updateMockTest = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { testName, score, testDate } = req.body;

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid mock test ID."
            });
        }

        const updates = {};

        if (testName !== undefined) {
            if (!testName.trim()) {
                return res.status(400).json({
                    message: "Test name cannot be empty."
                });
            }

            updates.testName = testName.trim();
        }

        if (score !== undefined) {
            const numericScore = Number(score);

            if (
                score === "" ||
                !Number.isFinite(numericScore) ||
                numericScore < 0 ||
                numericScore > 100
            ) {
                return res.status(400).json({
                    message: "Score must be between 0 and 100."
                });
            }

            updates.score = numericScore;
        }

        if (testDate !== undefined) {
            updates.testDate = testDate;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No update details provided."
            });
        }

        const mockTest = await MockTest.findOneAndUpdate(
            {
                _id: req.params.id,
                user: userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!mockTest) {
            return res.status(404).json({
                message: "Mock test not found."
            });
        }

        return res.status(200).json({
            message: "Mock test updated successfully.",
            mockTest
        });

    } catch (error) {
        console.error("Update mock test error:", error);

        return res.status(500).json({
            message: "Unable to update mock test."
        });
    }
};

// Delete a mock test
const deleteMockTest = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid mock test ID."
            });
        }

        const mockTest = await MockTest.findOneAndDelete({
            _id: req.params.id,
            user: userId
        });

        if (!mockTest) {
            return res.status(404).json({
                message: "Mock test not found."
            });
        }

        return res.status(200).json({
            message: "Mock test deleted successfully."
        });

    } catch (error) {
        console.error("Delete mock test error:", error);

        return res.status(500).json({
            message: "Unable to delete mock test."
        });
    }
};

module.exports = {
    addMockTest,
    getMockTests,
    updateMockTest,
    deleteMockTest
};
