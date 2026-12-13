
const Drive = require("../models/Drive");

// Add a new company drive or job application
const addDrive = async (req, res) => {
    try {
        const {
            companyName,
            role,
            package: packageValue,
            location,
            applicationDate,
            deadline,
            status,
            notes,
            companyWebsite,
            type,
            source,
            followUpAt
        } = req.body;

        if (!companyName || !companyName.trim()) {
            return res.status(400).json({
                message: "Company name is required"
            });
        }

        const drive = await Drive.create({
            user: req.user.id,
            companyName: companyName.trim(),
            role,
            package: packageValue,
            location,
            applicationDate: applicationDate || null,
            deadline: deadline || null,
            status,
            notes,
            companyWebsite,
            type: type || "On-campus",
            source: source || null,
            followUpAt: followUpAt || null
        });

        res.status(201).json({
            message: "Company drive added successfully",
            drive
        });

    } catch (error) {
        res.status(400).json({
            message: error.message || "Failed to add company drive"
        });
    }
};

// Get all drives belonging to the logged-in user
const getDrives = async (req, res) => {
    try {
        const drives = await Drive.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json(drives);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch company drives",
            error: error.message
        });
    }
};

// Update company drive details and interview rounds
const updateDrive = async (req, res) => {
    try {
        const allowedFields = [
            "companyName",
            "role",
            "package",
            "location",
            "applicationDate",
            "deadline",
            "status",
            "notes",
            "companyWebsite",
            "interviewRounds",
            "type",
            "source",
            "followUpAt"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        if (
            Object.prototype.hasOwnProperty.call(updateData, "companyName") &&
            (
                !updateData.companyName ||
                typeof updateData.companyName !== "string" ||
                !updateData.companyName.trim()
            )
        ) {
            return res.status(400).json({
                message: "Company name cannot be empty"
            });
        }

        if (
            Object.prototype.hasOwnProperty.call(updateData, "interviewRounds") &&
            !Array.isArray(updateData.interviewRounds)
        ) {
            return res.status(400).json({
                message: "Interview rounds must be an array"
            });
        }

        // Convert empty date values to null
        ["applicationDate", "deadline", "followUpAt"].forEach((field) => {
            if (updateData[field] === "") {
                updateData[field] = null;
            }
        });

        const drive = await Drive.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!drive) {
            return res.status(404).json({
                message: "Company drive not found"
            });
        }

        res.status(200).json({
            message: "Company drive updated successfully",
            drive
        });

    } catch (error) {
        res.status(400).json({
            message: error.message || "Failed to update company drive"
        });
    }
};

// Delete a company drive
const deleteDrive = async (req, res) => {
    try {
        const drive = await Drive.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!drive) {
            return res.status(404).json({
                message: "Company drive not found"
            });
        }

        res.status(200).json({
            message: "Company drive deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete company drive",
            error: error.message
        });
    }
};

module.exports = {
    addDrive,
    getDrives,
    updateDrive,
    deleteDrive
};
