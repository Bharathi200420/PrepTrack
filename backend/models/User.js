
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        dailyGoal: {
            type: Number,
            default: 3,
            min: 1,
            max: 100
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
