
const mongoose = require("mongoose");

const interviewRoundSchema = new mongoose.Schema(
    {
        roundName: {
            type: String,
            required: [true, "Round name is required"],
            trim: true
        },
        questionsAsked: {
            type: [String],
            default: []
        },
        outcome: {
            type: String,
            enum: ["Cleared", "Rejected", "Pending"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

const driveSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        companyName: {
            type: String,
            required: [true, "Company name is required"],
            trim: true
        },

        role: {
            type: String,
            trim: true,
            default: ""
        },

        package: {
            type: String,
            trim: true,
            default: ""
        },

        location: {
            type: String,
            trim: true,
            default: ""
        },

        applicationDate: {
            type: Date,
            default: null
        },

        deadline: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: [
                "Interested",
                "Applied",
                "Assessment",
                "Interview",
                "Selected",
                "Rejected"
            ],
            default: "Interested"
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        },

        companyWebsite: {
            type: String,
            trim: true,
            default: ""
        },

        // On-campus or Off-campus application
        type: {
            type: String,
            enum: ["On-campus", "Off-campus"],
            default: "On-campus"
        },

        // Source of the job application
        source: {
            type: String,
            enum: ["LinkedIn", "Referral", "Company Site"],
            default: null
        },

        // Follow-up reminder date
        followUpAt: {
            type: Date,
            default: null
        },

        // Interview round tracking
        interviewRounds: {
            type: [interviewRoundSchema],
            default: []
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Drive", driveSchema);
