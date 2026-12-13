
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Code2,
    RefreshCcw,
    Briefcase,
    BarChart3,
    LogOut,
    ClipboardList,
    Trophy,
    Target,
    TrendingUp,
    Plus,
    Pencil,
    Trash2,
    X,
    CalendarDays,
    Award
} from "lucide-react";

import API from "../services/api";
import "../styles/MockTests.css";

const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

function MockTests() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = user.name || "User";
    const userEmail = user.email || "No email available";
    const userInitial = userName.charAt(0).toUpperCase();

    const [mockTests, setMockTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        testName: "",
        score: "",
        testDate: getTodayDate()
    });

    // Fetch mock tests from the backend
    const fetchMockTests = async () => {
        try {
            setError("");

            const response = await API.get("/mock-tests");

            const records = Array.isArray(response.data)
                ? response.data
                : Array.isArray(response.data?.mockTests)
                    ? response.data.mockTests
                    : null;

            if (!records) {
                throw new Error("Invalid mock test response from server.");
            }

            setMockTests(records);
            return records;

        } catch (err) {
            console.error("Fetch mock tests error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load mock tests."
            );

            throw err;

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMockTests().catch(() => {});
    }, []);

    // Calculate summary statistics
    const stats = useMemo(() => {
        const total = mockTests.length;

        const average = total
            ? mockTests.reduce(
                (sum, test) => sum + Number(test.score),
                0
            ) / total
            : 0;

        const highest = total
            ? Math.max(
                ...mockTests.map((test) => Number(test.score))
            )
            : 0;

        return {
            total,
            average: average.toFixed(1),
            highest
        };
    }, [mockTests]);

    // Input handling
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            testName: "",
            score: "",
            testDate: getTodayDate()
        });

        setEditingId(null);
        setShowForm(false);
    };

    // Add or update a test
    const handleSubmit = async (e) => {
        e.preventDefault();

        const score = Number(formData.score);

        if (!formData.testName.trim()) {
            alert("Please enter the test name.");
            return;
        }

        if (
            formData.score === "" ||
            !Number.isFinite(score) ||
            score < 0 ||
            score > 100
        ) {
            alert("Score must be between 0 and 100.");
            return;
        }

        if (!formData.testDate) {
            alert("Please select the test date.");
            return;
        }

        const payload = {
            testName: formData.testName.trim(),
            score,
            testDate: formData.testDate
        };

        try {
            setSaving(true);
            setError("");

            if (editingId) {
                await API.put(
                    `/mock-tests/${editingId}`,
                    payload
                );
            } else {
                await API.post("/mock-tests", payload);
            }

            // Refresh the saved records before closing the form
            await fetchMockTests();

            resetForm();

        } catch (err) {
            console.error("Save mock test error:", err);

            alert(
                err.response?.data?.message ||
                err.message ||
                "Unable to save or refresh mock test."
            );

        } finally {
            setSaving(false);
        }
    };

    // Edit test
    const handleEdit = (test) => {
        setFormData({
            testName: test.testName,
            score: String(test.score),
            testDate: test.testDate
                ? new Date(test.testDate).toISOString().slice(0, 10)
                : getTodayDate()
        });

        setEditingId(test._id);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete test
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this mock test?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await API.delete(`/mock-tests/${id}`);

            setMockTests((previous) =>
                previous.filter((test) => test._id !== id)
            );

        } catch (err) {
            console.error("Delete mock test error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete mock test."
            );
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "No date";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Performance label
    const getPerformance = (score) => {
        const value = Number(score);

        if (value >= 90) return "Excellent";
        if (value >= 75) return "Good";
        if (value >= 50) return "Average";

        return "Needs Improvement";
    };

    // Latest seven tests, displayed in chronological order
    const chartTests = [...mockTests]
        .sort(
            (a, b) =>
                new Date(a.testDate) - new Date(b.testDate)
        )
        .slice(-7);

    if (loading) {
        return (
            <div className="mock-loading">
                Loading mock test scores...
            </div>
        );
    }

    return (
        <div className="mock-layout">

            {/* Sidebar */}
            <aside className="mock-sidebar">

                <h2 className="mock-logo">
                    <Code2 size={25} />
                    PrepTrack
                </h2>

                <nav className="mock-nav">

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

                    <Link to="/drives">
                        <Briefcase size={19} />
                        Company Drives
                    </Link>

                    <Link to="/analytics">
                        <BarChart3 size={19} />
                        Analytics
                    </Link>

                    <Link to="/mock-tests" className="active">
                        <ClipboardList size={19} />
                        Mock Tests
                    </Link>

                </nav>

                <div className="mock-sidebar-bottom">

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
                        className="mock-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="mock-main">

                <header className="mock-header">

                    <div>
                        <h1>Mock Test Scores</h1>

                        <p>
                            Monitor your assessment performance
                            and track your improvement.
                        </p>
                    </div>

                    <button
                        className="mock-add-button"
                        onClick={() => {
                            if (showForm) {
                                resetForm();
                            } else {
                                setEditingId(null);

                                setFormData({
                                    testName: "",
                                    score: "",
                                    testDate: getTodayDate()
                                });

                                setShowForm(true);
                            }
                        }}
                    >
                        {showForm ? (
                            <X size={19} />
                        ) : (
                            <Plus size={19} />
                        )}

                        {showForm ? "Close Form" : "Add Mock Test"}
                    </button>

                </header>

                {/* Error Message */}
                {error && (
                    <div className="mock-error">
                        <span>{error}</span>

                        <button
                            onClick={() => {
                                setLoading(false);
                                fetchMockTests().catch(() => {});
                            }}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Summary Cards */}
                <section className="mock-summary">

                    <div className="mock-stat-card">
                        <div className="mock-stat-icon purple">
                            <ClipboardList size={23} />
                        </div>

                        <span>Total Mock Tests</span>
                        <h2>{stats.total}</h2>
                        <small>Tests completed</small>
                    </div>

                    <div className="mock-stat-card">
                        <div className="mock-stat-icon green">
                            <TrendingUp size={23} />
                        </div>

                        <span>Average Score</span>
                        <h2>{stats.average}%</h2>
                        <small>Overall performance</small>
                    </div>

                    <div className="mock-stat-card">
                        <div className="mock-stat-icon orange">
                            <Trophy size={23} />
                        </div>

                        <span>Highest Score</span>
                        <h2>{stats.highest}%</h2>
                        <small>Personal best</small>
                    </div>

                    <div className="mock-stat-card">
                        <div className="mock-stat-icon blue">
                            <Target size={23} />
                        </div>

                        <span>Performance</span>

                        <h2>
                            {stats.total
                                ? getPerformance(stats.average)
                                : "--"}
                        </h2>

                        <small>Based on average score</small>
                    </div>

                </section>

                {/* Add / Edit Form */}
                {showForm && (
                    <section className="mock-form-panel">

                        <div className="mock-section-heading">
                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Mock Test"
                                        : "Add New Mock Test"}
                                </h2>

                                <p>
                                    Enter your assessment details.
                                </p>
                            </div>
                        </div>

                        <form
                            className="mock-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="mock-form-group">
                                <label htmlFor="testName">
                                    Test Name
                                </label>

                                <input
                                    id="testName"
                                    type="text"
                                    name="testName"
                                    placeholder="e.g. Java Mock Test"
                                    value={formData.testName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mock-form-group">
                                <label htmlFor="score">
                                    Score (%)
                                </label>

                                <input
                                    id="score"
                                    type="number"
                                    name="score"
                                    placeholder="Enter score (0-100)"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={formData.score}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mock-form-group">
                                <label htmlFor="testDate">
                                    Test Date
                                </label>

                                <input
                                    id="testDate"
                                    type="date"
                                    name="testDate"
                                    value={formData.testDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mock-form-actions">

                                <button
                                    type="submit"
                                    className="mock-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Test"
                                            : "Save Test"}
                                </button>

                                <button
                                    type="button"
                                    className="mock-cancel-button"
                                    onClick={resetForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>

                    </section>
                )}

                {/* Performance Chart */}
                <section className="mock-chart-panel">

                    <div className="mock-section-heading">
                        <div>
                            <h2>Performance Overview</h2>

                            <p>
                                Your latest mock test scores.
                            </p>
                        </div>

                        <Award size={22} />
                    </div>

                    {chartTests.length === 0 ? (

                        <div className="mock-empty-chart">
                            <TrendingUp size={35} />

                            <p>
                                Add your first mock test to see
                                your performance chart.
                            </p>
                        </div>

                    ) : (

                        <div className="mock-chart">

                            {chartTests.map((test) => (

                                <div
                                    className="mock-chart-column"
                                    key={test._id}
                                >

                                    <strong>{test.score}%</strong>

                                    <div className="mock-chart-bar-area">

                                        <div
                                            className="mock-chart-bar"
                                            style={{
                                                height: `${Math.max(
                                                    Number(test.score),
                                                    4
                                                )}%`
                                            }}
                                        />

                                    </div>

                                    <span title={test.testName}>
                                        {test.testName.length > 10
                                            ? `${test.testName.slice(0, 10)}...`
                                            : test.testName}
                                    </span>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Mock Test History */}
                <section className="mock-history-panel">

                    <div className="mock-section-heading">
                        <div>
                            <h2>Mock Test History</h2>

                            <p>
                                Review and manage your previous tests.
                            </p>
                        </div>

                        <CalendarDays size={22} />
                    </div>

                    {mockTests.length === 0 ? (

                        <div className="mock-empty-history">

                            <ClipboardList size={42} />

                            <h3>No Mock Tests Yet</h3>

                            <p>
                                Start tracking your preparation by
                                adding your first mock test.
                            </p>

                            <button
                                onClick={() => {
                                    setEditingId(null);

                                    setFormData({
                                        testName: "",
                                        score: "",
                                        testDate: getTodayDate()
                                    });

                                    setShowForm(true);

                                    window.scrollTo({
                                        top: 0,
                                        behavior: "smooth"
                                    });
                                }}
                            >
                                <Plus size={18} />
                                Add Your First Test
                            </button>

                        </div>

                    ) : (

                        <div className="mock-table-wrapper">

                            <table className="mock-table">

                                <thead>
                                    <tr>
                                        <th>Test Name</th>
                                        <th>Date</th>
                                        <th>Score</th>
                                        <th>Performance</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {[...mockTests]
                                        .sort(
                                            (a, b) =>
                                                new Date(b.testDate) -
                                                new Date(a.testDate)
                                        )
                                        .map((test) => (

                                            <tr key={test._id}>

                                                <td>
                                                    <div className="mock-test-name">

                                                        <div className="mock-test-icon">
                                                            <ClipboardList size={18} />
                                                        </div>

                                                        <strong>
                                                            {test.testName}
                                                        </strong>

                                                    </div>
                                                </td>

                                                <td>
                                                    {formatDate(test.testDate)}
                                                </td>

                                                <td>
                                                    <strong className="mock-score">
                                                        {test.score}%
                                                    </strong>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`mock-performance ${getPerformance(
                                                            test.score
                                                        )
                                                            .toLowerCase()
                                                            .replace(/\s+/g, "-")}`}
                                                    >
                                                        {getPerformance(test.score)}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="mock-actions">

                                                        <button
                                                            className="mock-edit-action"
                                                            title="Edit"
                                                            onClick={() => handleEdit(test)}
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            className="mock-delete-action"
                                                            title="Delete"
                                                            onClick={() => handleDelete(test._id)}
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>

                                        ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default MockTests;
