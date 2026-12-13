
const mongoose = require("mongoose");

const problemSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        platform: {
            type: String,
            enum: [
                "LeetCode",
                "GeeksforGeeks",
                "HackerRank",
                "CodeChef",
                "Other"
            ],
            default: "LeetCode"
        },

        problemLink: {
            type: String,
            default: ""
        },

        topic: {
            type: String,
            required: true
        },

        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            required: true
        },

        status: {
            type: String,
            enum: ["Solved", "Attempted", "Revisit"],
            default: "Solved"
        },

        solvedAt: {
            type: Date,
            default: null
        },

        notes: {
            type: String,
            default: ""
        },

        // Revision Tracking
        nextRevisionDate: {
            type: Date,
            default: null
        },

        lastReviewedAt: {
            type: Date,
            default: null
        },

        revisionCount: {
            type: Number,
            default: 0
        },

        revisionInterval: {
            type: Number,
            default: 1
        },

        // Revision History
        revisionHistory: [
            {
                reviewedAt: {
                    type: Date,
                    default: Date.now
                },

                revisionNumber: {
                    type: Number,
                    required: true
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

const Problem = mongoose.model("Problem", problemSchema);

module.exports = Problem;
