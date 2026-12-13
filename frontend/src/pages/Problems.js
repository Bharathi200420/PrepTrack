
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Code2,
    Plus,
    Trash2,
    Pencil,
    Search,
    RefreshCcw,
    Briefcase,
    BarChart3,
    LayoutDashboard,
    ClipboardList,
    LogOut,
    X,
    Download
} from "lucide-react";

import API from "../services/api";
import "../styles/Problems.css";

const topics = [
    "All",
    "Arrays",
    "Strings",
    "Linked lists",
    "Stacks and queues",
    "Trees",
    "Graphs",
    "Dynamic programming",
    "Sorting and searching",
    "Recursion",
    "Math",
    "Other"
];

const normalizeTopic = (topic) => {
    const value = (topic || "").trim().toLowerCase();

    const aliases = {
        "array": "arrays",
        "linked list": "linked lists",
        "linked lists": "linked lists",
        "stack": "stacks and queues",
        "queue": "stacks and queues",
        "stacks": "stacks and queues",
        "queues": "stacks and queues",
        "dynamic programming": "dynamic programming",
        "dp": "dynamic programming",
        "sorting": "sorting and searching",
        "searching": "sorting and searching",
        "sorting and searching": "sorting and searching"
    };

    return aliases[value] || value;
};

function Problems() {
    const navigate = useNavigate();

    const [problems, setProblems] = useState([]);

    const [search, setSearch] = useState("");
    const [selectedTopic, setSelectedTopic] = useState("All");
    const [selectedDifficulty, setSelectedDifficulty] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const userName = user.name || "User";
    const userEmail = user.email || "No email available";
    const userInitial = userName.charAt(0).toUpperCase();

    const initialForm = {
        title: "",
        platform: "LeetCode",
        problemLink: "",
        topic: "",
        difficulty: "Easy",
        status: "Solved",
        notes: ""
    };

    const [formData, setFormData] = useState(initialForm);

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Fetch all problems
    const fetchProblems = async () => {
        try {
            const response = await API.get("/problems", config);
            const data = response.data;

            if (Array.isArray(data)) {
                setProblems(data);
            } else if (Array.isArray(data.problems)) {
                setProblems(data.problems);
            } else {
                setProblems([]);
                console.error("Unexpected API response:", data);
            }

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Can't reach the server. Check that the backend is running."
            );

            setProblems([]);
        }
    };

    useEffect(() => {
        fetchProblems();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Add or update problem
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            if (editingId) {
                await API.put(
                    `/problems/${editingId}`,
                    formData,
                    config
                );

                setMessage("Problem updated successfully!");
            } else {
                await API.post("/problems", formData, config);

                setMessage("Problem added successfully!");
            }

            setFormData(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchProblems();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save problem."
            );
        }
    };

    // Edit problem
    const handleEdit = (problem) => {
        setFormData({
            title: problem.title || "",
            platform: problem.platform || "LeetCode",
            problemLink: problem.problemLink || "",
            topic: problem.topic || "",
            difficulty: problem.difficulty || "Easy",
            status: problem.status || "Solved",
            notes: problem.notes || ""
        });

        setEditingId(problem._id);
        setShowForm(true);
        setMessage("");
        setError("");
    };

    // Delete problem
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this problem?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/problems/${id}`, config);

            setMessage("Problem deleted successfully!");
            await fetchProblems();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete problem."
            );
        }
    };

    // Export filtered problems as CSV
    const handleExportCSV = () => {
        if (filteredProblems.length === 0) {
            setError("No problems available to export.");
            return;
        }

        const headers = [
            "Problem Title",
            "Platform",
            "Problem Link",
            "Topic",
            "Difficulty",
            "Status",
            "Notes",
            "Created Date"
        ];

        const escapeCSV = (value) => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
        };

        const rows = filteredProblems.map((problem) => [
            problem.title,
            problem.platform,
            problem.problemLink,
            problem.topic,
            problem.difficulty,
            problem.status,
            problem.notes,
            problem.createdAt
                ? new Date(problem.createdAt).toLocaleDateString("en-IN")
                : ""
        ]);

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows.map((row) => row.map(escapeCSV).join(","))
        ].join("\r\n");

        // Add BOM for Excel UTF-8 compatibility
        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `PrepTrack_Problems_${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);

        setMessage("CSV exported successfully!");
        setError("");
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // Check whether a problem belongs to a selected topic
    const matchesTopic = (problem) => {
        if (selectedTopic === "All") {
            return true;
        }

        const problemTopic = normalizeTopic(problem.topic);

        if (selectedTopic === "Other") {
            const knownTopics = topics
                .filter((topic) => topic !== "All" && topic !== "Other")
                .map(normalizeTopic);

            return !knownTopics.includes(problemTopic);
        }

        return problemTopic === normalizeTopic(selectedTopic);
    };

    // Search and filter problems
    const filteredProblems = problems.filter((problem) => {
        const matchesSearch = (problem.title || "")
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesDifficulty =
            selectedDifficulty === "All" ||
            (problem.difficulty || "").toLowerCase() ===
            selectedDifficulty.toLowerCase();

        const matchesStatus =
            selectedStatus === "All" ||
            (problem.status || "").toLowerCase() ===
            selectedStatus.toLowerCase();

        return (
            matchesSearch &&
            matchesTopic(problem) &&
            matchesDifficulty &&
            matchesStatus
        );
    });

    // Reset all filters
    const resetFilters = () => {
        setSearch("");
        setSelectedTopic("All");
        setSelectedDifficulty("All");
        setSelectedStatus("All");
    };

    return (
        <div className="problems-layout">

            {/* Sidebar */}
            <aside className="problems-sidebar">

                <div className="problems-logo">
                    <Code2 size={28} />
                    <h2>PrepTrack</h2>
                </div>

                <nav>
                    <Link to="/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/problems" className="active">
                        <Code2 size={19} />
                        Problems
                    </Link>

                    <Link to="/revisions">
                        <RefreshCcw size={19} />
                        Revisions
                    </Link>

                    <Link to="/drives">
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

                {/* User Profile and Logout */}
                <div className="problems-sidebar-bottom">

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
                        className="problems-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="problems-main">

                {/* Header */}
                <header className="problems-header">

                    <div>
                        <h1>Problems</h1>
                        <p>Manage and track your coding practice.</p>
                    </div>

                    <button
                        className="add-problem-button"
                        onClick={() => {
                            setFormData(initialForm);
                            setEditingId(null);
                            setShowForm(true);
                            setMessage("");
                            setError("");
                        }}
                    >
                        <Plus size={19} />
                        Log Problem
                    </button>

                </header>

                {/* Topic Filters */}
                <div className="problem-topic-filters">

                    {topics.map((topic) => (
                        <button
                            key={topic}
                            type="button"
                            className={`topic-filter ${selectedTopic === topic ? "active" : ""}`}
                            onClick={() => setSelectedTopic(topic)}
                        >
                            {topic}
                        </button>
                    ))}

                </div>

                {/* Search and Dropdown Filters */}
                <div className="problem-filter-row">

                    <div className="problem-search">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by title"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        className="problem-filter-select"
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                    >
                        <option value="All">Any difficulty</option>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>

                    <select
                        className="problem-filter-select"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                        <option value="All">Any status</option>
                        <option value="Solved">Solved</option>
                        <option value="Attempted">Attempted</option>
                        <option value="Revisit">Revisit</option>
                    </select>

                </div>

                {/* Success Message */}
                {message && (
                    <p className="success-message">{message}</p>
                )}

                {/* Error Message */}
                {error && (
                    <p className="error-message">{error}</p>
                )}

                {/* Add / Edit Problem Form */}
                {showForm && (

                    <div className="problem-form-card">

                        <div className="form-heading">

                            <h2>
                                {editingId ? "Edit Problem" : "Log New Problem"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingId(null);
                                    setFormData(initialForm);
                                }}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="problem-form-grid">

                                <div>
                                    <label>Problem Title</label>

                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="Enter problem title"
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Platform</label>

                                    <select
                                        name="platform"
                                        value={formData.platform}
                                        onChange={handleChange}
                                    >
                                        <option>LeetCode</option>
                                        <option>GeeksforGeeks</option>
                                        <option>HackerRank</option>
                                        <option>CodeChef</option>
                                        <option>Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label>Problem Link</label>

                                    <input
                                        type="url"
                                        name="problemLink"
                                        value={formData.problemLink}
                                        onChange={handleChange}
                                        placeholder="https://..."
                                    />
                                </div>

                                <div>
                                    <label>Topic</label>

                                    <input
                                        type="text"
                                        name="topic"
                                        value={formData.topic}
                                        onChange={handleChange}
                                        placeholder="Example: Arrays"
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Difficulty</label>

                                    <select
                                        name="difficulty"
                                        value={formData.difficulty}
                                        onChange={handleChange}
                                    >
                                        <option>Easy</option>
                                        <option>Medium</option>
                                        <option>Hard</option>
                                    </select>
                                </div>

                                <div>
                                    <label>Status</label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option>Solved</option>
                                        <option>Attempted</option>
                                        <option>Revisit</option>
                                    </select>
                                </div>

                            </div>

                            <div className="notes-field">

                                <label>Notes</label>

                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder="Add your approach or learning notes..."
                                    rows="3"
                                />

                            </div>

                            <button
                                type="submit"
                                className="save-problem-button"
                            >
                                {editingId ? "Update Problem" : "Save Problem"}
                            </button>

                        </form>

                    </div>
                )}

                {/* Problem List Header */}
                <div className="problem-list-header">

                    <div>
                        <h2>Your Problems</h2>

                        <span>
                            {filteredProblems.length} of {problems.length} problems
                        </span>
                    </div>

                    <button
                        type="button"
                        className="export-csv-button"
                        onClick={handleExportCSV}
                        disabled={filteredProblems.length === 0}
                    >
                        <Download size={17} />
                        Export CSV
                    </button>

                </div>

                {/* Problems Table */}
                <div className="problem-table-wrapper">

                    <table className="problem-table">

                        <thead>
                            <tr>
                                <th>Problem</th>
                                <th>Platform</th>
                                <th>Topic</th>
                                <th>Difficulty</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredProblems.length === 0 ? (

                                <tr>
                                    <td colSpan="6" className="empty-problems">

                                        {problems.length === 0
                                            ? "No problems logged yet. Add your first problem!"
                                            : "No matching problems found. Try changing your filters."}

                                        <br />

                                        {problems.length > 0 && (
                                            <button
                                                type="button"
                                                className="reset-problem-filters"
                                                onClick={resetFilters}
                                            >
                                                Clear filters
                                            </button>
                                        )}

                                    </td>
                                </tr>

                            ) : (

                                filteredProblems.map((problem) => (

                                    <tr key={problem._id}>

                                        <td>
                                            {problem.problemLink ? (

                                                <a
                                                    href={problem.problemLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    {problem.title}
                                                </a>

                                            ) : (
                                                problem.title
                                            )}
                                        </td>

                                        <td>{problem.platform}</td>

                                        <td>{problem.topic}</td>

                                        <td>
                                            <span
                                                className={`difficulty-badge ${(problem.difficulty || "").toLowerCase()}`}
                                            >
                                                {problem.difficulty}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${(problem.status || "").toLowerCase()}`}
                                            >
                                                {problem.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="problem-actions">

                                                <button
                                                    onClick={() => handleEdit(problem)}
                                                    title="Edit"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(problem._id)}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </main>

        </div>
    );
}

export default Problems;
