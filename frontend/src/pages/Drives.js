
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Code2,
    RefreshCcw,
    Briefcase,
    BarChart3,
    ClipboardList,
    LogOut,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    MessageSquare,
    ChevronDown,
    ChevronUp,
    Save,
    CalendarClock
} from "lucide-react";

import API from "../services/api";
import "../styles/Drives.css";

const initialForm = {
    companyName: "",
    role: "",
    package: "",
    location: "",
    applicationDate: "",
    deadline: "",
    status: "Applied",
    notes: "",
    companyWebsite: "",
    type: "On-campus",
    source: "",
    followUpAt: ""
};

const initialRoundForm = {
    roundName: "",
    questionsText: "",
    outcome: "Pending"
};

function Drives() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = user.name || "User";
    const userEmail = user.email || "No email available";
    const userInitial = userName.charAt(0).toUpperCase();

    const [drives, setDrives] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [filterType, setFilterType] = useState("All");
    const [message, setMessage] = useState("");

    const [expandedRounds, setExpandedRounds] = useState({});
    const [roundForms, setRoundForms] = useState({});
    const [savingRoundId, setSavingRoundId] = useState(null);

    const [formData, setFormData] = useState(initialForm);

    // Fetch company drives and job applications
    const fetchDrives = async () => {
        try {
            const response = await API.get("/drives", config);
            const data = response.data;

            setDrives(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.drives)
                        ? data.drives
                        : []
            );
        } catch (error) {
            console.error("Error fetching drives:", error);
            setMessage("Unable to load company drives.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrives();
    }, []);

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Add or update application
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                ...formData,
                applicationDate: formData.applicationDate || null,
                deadline: formData.deadline || null,
                followUpAt: formData.followUpAt || null,
                source: formData.source || null
            };

            if (editingId) {
                await API.put(
                    `/drives/${editingId}`,
                    payload,
                    config
                );

                setMessage("Application updated successfully!");
            } else {
                await API.post(
                    "/drives",
                    payload,
                    config
                );

                setMessage("Application added successfully!");
            }

            setFormData(initialForm);
            setShowForm(false);
            setEditingId(null);

            await fetchDrives();

        } catch (error) {
            console.error("Error saving application:", error);

            setMessage(
                error.response?.data?.message ||
                "Unable to save application."
            );
        }
    };

    // Edit application
    const handleEdit = (drive) => {
        setFormData({
            companyName: drive.companyName || "",
            role: drive.role || "",
            package: drive.package || "",
            location: drive.location || "",
            applicationDate: drive.applicationDate
                ? drive.applicationDate.substring(0, 10)
                : "",
            deadline: drive.deadline
                ? drive.deadline.substring(0, 10)
                : "",
            status: drive.status || "Applied",
            notes: drive.notes || "",
            companyWebsite: drive.companyWebsite || "",
            type: drive.type || "On-campus",
            source: drive.source || "",
            followUpAt: drive.followUpAt
                ? drive.followUpAt.substring(0, 10)
                : ""
        });

        setEditingId(drive._id);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete application
    const handleDelete = async (id) => {
        if (!window.confirm(
            "Delete this application? Its interview history will also be deleted."
        )) {
            return;
        }

        try {
            await API.delete(`/drives/${id}`, config);
            setMessage("Application deleted successfully!");
            await fetchDrives();
        } catch (error) {
            console.error("Error deleting application:", error);
            setMessage("Unable to delete application.");
        }
    };

    // Toggle interview history
    const toggleInterviewHistory = (driveId) => {
        setExpandedRounds((previous) => ({
            ...previous,
            [driveId]: !previous[driveId]
        }));
    };

    // Open interview round form
    const openRoundForm = (driveId) => {
        setRoundForms((previous) => ({
            ...previous,
            [driveId]: { ...initialRoundForm }
        }));
    };

    // Handle interview round changes
    const handleRoundChange = (driveId, field, value) => {
        setRoundForms((previous) => ({
            ...previous,
            [driveId]: {
                ...(previous[driveId] || initialRoundForm),
                [field]: value
            }
        }));
    };

    // Save interview round
    const handleAddRound = async (e, drive) => {
        e.preventDefault();

        const roundForm = roundForms[drive._id] || initialRoundForm;

        if (!roundForm.roundName.trim()) {
            setMessage("Please enter the interview round name.");
            return;
        }

        const questionsAsked = roundForm.questionsText
            .split("\n")
            .map((question) => question.trim())
            .filter(Boolean);

        const newRound = {
            roundName: roundForm.roundName.trim(),
            questionsAsked,
            outcome: roundForm.outcome
        };

        try {
            setSavingRoundId(drive._id);
            setMessage("");

            await API.put(
                `/drives/${drive._id}`,
                {
                    interviewRounds: [
                        ...(drive.interviewRounds || []),
                        newRound
                    ]
                },
                config
            );

            setMessage("Interview round saved successfully!");

            setRoundForms((previous) => ({
                ...previous,
                [drive._id]: null
            }));

            await fetchDrives();

        } catch (error) {
            console.error("Error saving interview round:", error);

            setMessage(
                error.response?.data?.message ||
                "Unable to save interview round."
            );
        } finally {
            setSavingRoundId(null);
        }
    };

    // Delete interview round
    const handleDeleteRound = async (drive, roundId) => {
        if (!window.confirm("Delete this interview round?")) {
            return;
        }

        try {
            const updatedRounds = (drive.interviewRounds || [])
                .filter((round) => round._id !== roundId);

            await API.put(
                `/drives/${drive._id}`,
                {
                    interviewRounds: updatedRounds
                },
                config
            );

            setMessage("Interview round deleted successfully!");
            await fetchDrives();

        } catch (error) {
            console.error("Error deleting interview round:", error);

            setMessage(
                error.response?.data?.message ||
                "Unable to delete interview round."
            );
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // Get date difference without time-of-day effects
    const getDateDifference = (dateValue) => {
        if (!dateValue) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const targetDate = new Date(dateValue);
        targetDate.setHours(0, 0, 0, 0);

        return Math.round(
            (targetDate - today) / (1000 * 60 * 60 * 24)
        );
    };

    // Deadline badge
    const getDeadlineStatus = (deadline) => {
        const difference = getDateDifference(deadline);

        if (difference === null) return null;

        if (difference < 0) {
            return {
                label: "Expired",
                className: "expired"
            };
        }

        if (difference <= 2) {
            return {
                label: difference === 0
                    ? "Due Today"
                    : `Due in ${difference} day${difference > 1 ? "s" : ""}`,
                className: "due-soon"
            };
        }

        return {
            label: `${difference} days left`,
            className: "upcoming"
        };
    };

    // Follow-up reminder badge
    const getFollowUpStatus = (followUpAt) => {
        const difference = getDateDifference(followUpAt);

        if (difference === null) return null;

        if (difference < 0) {
            return {
                label: "Follow-up Overdue",
                className: "follow-up-overdue"
            };
        }

        if (difference === 0) {
            return {
                label: "Follow-up Today",
                className: "follow-up-today"
            };
        }

        return {
            label: `Follow-up in ${difference} day${difference > 1 ? "s" : ""}`,
            className: "follow-up-upcoming"
        };
    };

    // Search and filter applications
    const filteredDrives = drives.filter((drive) => {
        const companyName = (drive.companyName || "").toLowerCase();
        const role = (drive.role || "").toLowerCase();

        const searchValue = search.toLowerCase();

        const matchesSearch =
            companyName.includes(searchValue) ||
            role.includes(searchValue);

        const matchesStatus =
            filterStatus === "All" ||
            drive.status === filterStatus;

        const matchesType =
            filterType === "All" ||
            (drive.type || "On-campus") === filterType;

        return matchesSearch && matchesStatus && matchesType;
    });

    const followUpsDue = drives.filter((drive) => {
        const difference = getDateDifference(drive.followUpAt);

        return (
            difference !== null &&
            difference <= 0 &&
            !["Selected", "Rejected"].includes(drive.status)
        );
    }).length;

    return (
        <div className="drives-layout">

            {/* Sidebar */}
            <aside className="drives-sidebar">

                <h2 className="drives-logo">
                    <Code2 size={25} />
                    PrepTrack
                </h2>

                <nav className="drives-nav">

                    <Link to="/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/problems">
                        <Code2 size={19} />
                        Problems
                    </Link>

                    <Link to="/revisions">
                        <RefreshCcw size={19} />
                        Revisions
                    </Link>

                    <Link to="/drives" className="active">
                        <Briefcase size={19} />
                        Company Drives
                    </Link>

                    <Link to="/analytics">
                        <BarChart3 size={19} />
                        Analytics
                    </Link>

                    <Link to="/mock-tests">
                        <ClipboardList size={19} />
                        Mock Tests
                    </Link>

                </nav>

                <div className="drives-sidebar-bottom">

                    <div className="sidebar-user-profile">

                        <div className="sidebar-user-avatar">
                            {userInitial}
                        </div>

                        <div className="sidebar-user-info">
                            <h4>{userName}</h4>
                            <p>{userEmail}</p>
                        </div>

                    </div>

                    <button
                        className="drives-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="drives-main">

                {/* Header */}
                <header className="drives-header">

                    <div>
                        <h1>Job Application Tracker</h1>
                        <p>
                            Manage campus placements, off-campus applications,
                            and interview experiences.
                        </p>
                    </div>

                    <button
                        className="add-drive-button"
                        onClick={() => {
                            setFormData(initialForm);
                            setEditingId(null);
                            setShowForm(true);
                        }}
                    >
                        <Plus size={18} />
                        Add Application
                    </button>

                </header>

                {/* Messages */}
                {message && (
                    <div className="drives-message">
                        {message}

                        <button onClick={() => setMessage("")}>
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Summary Cards */}
                <section className="drives-summary">

                    <div className="drive-summary-card">
                        <span>Total Applications</span>
                        <h2>{drives.length}</h2>
                    </div>

                    <div className="drive-summary-card">
                        <span>On-campus</span>
                        <h2>
                            {drives.filter(
                                (d) => (d.type || "On-campus") === "On-campus"
                            ).length}
                        </h2>
                    </div>

                    <div className="drive-summary-card">
                        <span>Off-campus</span>
                        <h2>
                            {drives.filter(
                                (d) => d.type === "Off-campus"
                            ).length}
                        </h2>
                    </div>

                    <div className="drive-summary-card">
                        <span>Follow-ups Due</span>
                        <h2>{followUpsDue}</h2>
                    </div>

                </section>

                {/* Search and Filters */}
                <section className="drives-toolbar">

                    <div className="drive-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search company or role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="All">All Applications</option>
                        <option value="On-campus">On-campus</option>
                        <option value="Off-campus">Off-campus</option>
                    </select>

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="Interested">Interested</option>
                        <option value="Applied">Applied</option>
                        <option value="Assessment">Assessment</option>
                        <option value="Interview">Interview</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                    </select>

                </section>

                {/* Add / Edit Application Form */}
                {showForm && (

                    <section className="drive-form-card">

                        <div className="drive-form-header">

                            <h2>
                                {editingId
                                    ? "Edit Job Application"
                                    : "Add Job Application"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingId(null);
                                    setFormData(initialForm);
                                }}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="drive-form-grid">

                                <input
                                    name="companyName"
                                    placeholder="Company Name"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    name="role"
                                    placeholder="Job Role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    name="package"
                                    placeholder="Package (e.g. 5 LPA)"
                                    value={formData.package}
                                    onChange={handleChange}
                                />

                                <input
                                    name="location"
                                    placeholder="Location"
                                    value={formData.location}
                                    onChange={handleChange}
                                />

                                <div>
                                    <label>Application Type</label>

                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                    >
                                        <option value="On-campus">
                                            On-campus
                                        </option>
                                        <option value="Off-campus">
                                            Off-campus
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label>Application Source</label>

                                    <select
                                        name="source"
                                        value={formData.source}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Source</option>
                                        <option value="LinkedIn">LinkedIn</option>
                                        <option value="Referral">Referral</option>
                                        <option value="Company Site">
                                            Company Site
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label>Application Date</label>

                                    <input
                                        type="date"
                                        name="applicationDate"
                                        value={formData.applicationDate}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label>Deadline</label>

                                    <input
                                        type="date"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label>Follow-up Date</label>

                                    <input
                                        type="date"
                                        name="followUpAt"
                                        value={formData.followUpAt}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label>Application Status</label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Interested">Interested</option>
                                        <option value="Applied">Applied</option>
                                        <option value="Assessment">Assessment</option>
                                        <option value="Interview">Interview</option>
                                        <option value="Selected">Selected</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>

                                <input
                                    name="companyWebsite"
                                    placeholder="Company Website"
                                    value={formData.companyWebsite}
                                    onChange={handleChange}
                                />

                            </div>

                            <textarea
                                name="notes"
                                placeholder="Notes..."
                                value={formData.notes}
                                onChange={handleChange}
                                rows="3"
                            />

                            <button
                                type="submit"
                                className="save-drive-button"
                            >
                                {editingId
                                    ? "Update Application"
                                    : "Save Application"}
                            </button>

                        </form>

                    </section>
                )}

                {/* Application List */}
                <section className="drives-list">

                    {loading ? (

                        <p>Loading applications...</p>

                    ) : filteredDrives.length === 0 ? (

                        <div className="drives-empty">
                            <Briefcase size={40} />
                            <h3>No applications found</h3>
                            <p>Add your first job application.</p>
                        </div>

                    ) : (

                        filteredDrives.map((drive) => {
                            const deadlineStatus = getDeadlineStatus(
                                drive.deadline
                            );

                            const followUpStatus = getFollowUpStatus(
                                drive.followUpAt
                            );

                            const interviewRounds =
                                drive.interviewRounds || [];

                            const roundForm =
                                roundForms[drive._id] || initialRoundForm;

                            return (
                                <article
                                    className="drive-card"
                                    key={drive._id}
                                >

                                    {/* Application Details */}
                                    <div className="drive-card-top">

                                        <div>
                                            <h3>{drive.companyName}</h3>
                                            <p>{drive.role}</p>
                                        </div>

                                        <span
                                            className={`drive-status ${(drive.status || "Applied")
                                                .toLowerCase()
                                                .replace(/\s+/g, "-")}`}
                                        >
                                            {drive.status || "Applied"}
                                        </span>

                                    </div>

                                    {/* Application Type and Source */}
                                    <div className="application-meta">

                                        <span className="application-type-badge">
                                            {drive.type || "On-campus"}
                                        </span>

                                        {drive.source && (
                                            <span className="application-source-badge">
                                                Source: {drive.source}
                                            </span>
                                        )}

                                    </div>

                                    {/* Application Information */}
                                    <div className="drive-details">

                                        <span>
                                            Package: {drive.package || "Not specified"}
                                        </span>

                                        <span>
                                            Location: {drive.location || "Not specified"}
                                        </span>

                                        <span>
                                            Application: {drive.applicationDate
                                                ? drive.applicationDate.substring(0, 10)
                                                : "Not specified"}
                                        </span>

                                        <span className="drive-deadline">
                                            Deadline: {drive.deadline
                                                ? drive.deadline.substring(0, 10)
                                                : "Not specified"}

                                            {deadlineStatus && (
                                                <span
                                                    className={`deadline-badge ${deadlineStatus.className}`}
                                                >
                                                    {deadlineStatus.label}
                                                </span>
                                            )}
                                        </span>

                                        <span className="drive-follow-up">
                                            <CalendarClock size={15} />
                                            Follow-up: {drive.followUpAt
                                                ? drive.followUpAt.substring(0, 10)
                                                : "Not scheduled"}

                                            {followUpStatus && (
                                                <span
                                                    className={`follow-up-badge ${followUpStatus.className}`}
                                                >
                                                    {followUpStatus.label}
                                                </span>
                                            )}
                                        </span>

                                    </div>

                                    {drive.notes && (
                                        <p className="drive-notes">
                                            {drive.notes}
                                        </p>
                                    )}

                                    {/* Application Actions */}
                                    <div className="drive-actions">

                                        {drive.companyWebsite && (
                                            <a
                                                href={drive.companyWebsite}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Company Website
                                            </a>
                                        )}

                                        <button onClick={() => handleEdit(drive)}>
                                            <Pencil size={16} />
                                            Edit
                                        </button>

                                        <button
                                            className="delete-drive-button"
                                            onClick={() => handleDelete(drive._id)}
                                        >
                                            <Trash2 size={16} />
                                            Delete
                                        </button>

                                    </div>

                                    {/* Interview History */}
                                    <div className="interview-history-section">

                                        <button
                                            type="button"
                                            className="interview-history-toggle"
                                            onClick={() => toggleInterviewHistory(drive._id)}
                                        >
                                            <span>
                                                <MessageSquare size={18} />
                                                Interview History ({interviewRounds.length})
                                            </span>

                                            {expandedRounds[drive._id]
                                                ? <ChevronUp size={19} />
                                                : <ChevronDown size={19} />
                                            }
                                        </button>

                                        {expandedRounds[drive._id] && (

                                            <div className="interview-history-content">

                                                {interviewRounds.length === 0 ? (

                                                    <p className="no-interview-rounds">
                                                        No interview rounds recorded yet.
                                                    </p>

                                                ) : (

                                                    <div className="interview-round-list">

                                                        {interviewRounds.map((round, index) => (

                                                            <div
                                                                className="interview-round-card"
                                                                key={round._id || index}
                                                            >

                                                                <div className="interview-round-header">

                                                                    <div>
                                                                        <span className="round-number">
                                                                            Round {index + 1}
                                                                        </span>

                                                                        <h4>{round.roundName}</h4>
                                                                    </div>

                                                                    <div className="round-header-actions">

                                                                        <span
                                                                            className={`round-outcome ${(round.outcome || "Pending").toLowerCase()}`}
                                                                        >
                                                                            {round.outcome || "Pending"}
                                                                        </span>

                                                                        <button
                                                                            type="button"
                                                                            className="delete-round-button"
                                                                            title="Delete round"
                                                                            onClick={() =>
                                                                                handleDeleteRound(
                                                                                    drive,
                                                                                    round._id
                                                                                )
                                                                            }
                                                                        >
                                                                            <Trash2 size={15} />
                                                                        </button>

                                                                    </div>

                                                                </div>

                                                                <div className="round-questions">

                                                                    <strong>Questions Asked</strong>

                                                                    {round.questionsAsked?.length > 0 ? (

                                                                        <ul>
                                                                            {round.questionsAsked.map(
                                                                                (question, questionIndex) => (
                                                                                    <li key={questionIndex}>
                                                                                        {question}
                                                                                    </li>
                                                                                )
                                                                            )}
                                                                        </ul>

                                                                    ) : (

                                                                        <p>No questions recorded.</p>

                                                                    )}

                                                                </div>

                                                            </div>

                                                        ))}

                                                    </div>

                                                )}

                                                {/* Add Interview Round */}
                                                {roundForms[drive._id] ? (

                                                    <form
                                                        className="interview-round-form"
                                                        onSubmit={(e) =>
                                                            handleAddRound(e, drive)
                                                        }
                                                    >

                                                        <h4>Add Interview Round</h4>

                                                        <div className="round-form-grid">

                                                            <div>
                                                                <label>Round Name</label>

                                                                <input
                                                                    type="text"
                                                                    placeholder="Example: Technical Round 1"
                                                                    value={roundForm.roundName}
                                                                    onChange={(e) =>
                                                                        handleRoundChange(
                                                                            drive._id,
                                                                            "roundName",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    required
                                                                />
                                                            </div>

                                                            <div>
                                                                <label>Outcome</label>

                                                                <select
                                                                    value={roundForm.outcome}
                                                                    onChange={(e) =>
                                                                        handleRoundChange(
                                                                            drive._id,
                                                                            "outcome",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                >
                                                                    <option value="Pending">Pending</option>
                                                                    <option value="Cleared">Cleared</option>
                                                                    <option value="Rejected">Rejected</option>
                                                                </select>
                                                            </div>

                                                        </div>

                                                        <label>Questions Asked</label>

                                                        <textarea
                                                            rows="4"
                                                            placeholder={"Enter one question per line:\nExplain OOP concepts.\nWhat is React useState?\nDifference between SQL and MongoDB?"}
                                                            value={roundForm.questionsText}
                                                            onChange={(e) =>
                                                                handleRoundChange(
                                                                    drive._id,
                                                                    "questionsText",
                                                                    e.target.value
                                                                )
                                                            }
                                                        />

                                                        <div className="round-form-actions">

                                                            <button
                                                                type="submit"
                                                                className="save-round-button"
                                                                disabled={savingRoundId === drive._id}
                                                            >
                                                                <Save size={16} />
                                                                {savingRoundId === drive._id
                                                                    ? "Saving..."
                                                                    : "Save Round"}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="cancel-round-button"
                                                                onClick={() =>
                                                                    setRoundForms((previous) => ({
                                                                        ...previous,
                                                                        [drive._id]: null
                                                                    }))
                                                                }
                                                            >
                                                                Cancel
                                                            </button>

                                                        </div>

                                                    </form>

                                                ) : (

                                                    <button
                                                        type="button"
                                                        className="add-interview-round-button"
                                                        onClick={() => openRoundForm(drive._id)}
                                                    >
                                                        <Plus size={17} />
                                                        Add Interview Round
                                                    </button>

                                                )}

                                            </div>

                                        )}

                                    </div>

                                </article>
                            );
                        })

                    )}

                </section>

            </main>

        </div>
    );
}

export default Drives;
