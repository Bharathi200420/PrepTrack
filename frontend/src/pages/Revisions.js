
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Code2,
    LayoutDashboard,
    RefreshCcw,
    Briefcase,
    BarChart3,
    ClipboardList,
    LogOut,
    Clock,
    CheckCircle,
    ExternalLink,
    History,
    CalendarDays,
    BookOpen,
    ChevronDown,
    ChevronUp
} from "lucide-react";

import API from "../services/api";
import "../styles/Revisions.css";

function Revisions() {
    const [problems, setProblems] = useState([]);
    const [historyData, setHistoryData] = useState({});
    const [expandedProblem, setExpandedProblem] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Logged-in user details
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const userName = user.name || "User";
    const userEmail = user.email || "No email available";
    const userInitial = userName.charAt(0).toUpperCase();

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Fetch due revisions
    const fetchRevisions = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                "/revisions/due",
                config
            );

            const data = response.data;

            if (Array.isArray(data.problems)) {
                setProblems(data.problems);
            } else {
                setProblems([]);
                console.error("Unexpected API response:", data);
            }

        } catch (err) {
            console.error("Revision Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load revisions."
            );

            setProblems([]);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRevisions();
    }, []);

    // Record revision
    const handleReview = async (id, rating) => {
        setMessage("");
        setError("");

        try {
            const response = await API.post(
                `/revisions/${id}/review`,
                { rating },
                config
            );

            setMessage(
                `Revision completed! Next review: ${
                    new Date(
                        response.data.nextRevisionDate
                    ).toLocaleDateString()
                }`
            );

            // Clear cached history for this problem
            setHistoryData((previous) => {
                const updated = { ...previous };
                delete updated[id];
                return updated;
            });

            await fetchRevisions();

        } catch (err) {
            console.error("Review Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to record revision."
            );
        }
    };

    // Fetch revision history for a problem
    const fetchRevisionHistory = async (problemId) => {
        try {
            setHistoryLoading(true);
            setError("");

            const response = await API.get(
                `/problems/${problemId}/revision-history`,
                config
            );

            setHistoryData((previous) => ({
                ...previous,
                [problemId]: response.data
            }));

        } catch (err) {
            console.error("Revision History Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load revision history."
            );

        } finally {
            setHistoryLoading(false);
        }
    };

    // Expand or collapse revision history
    const toggleHistory = async (problemId) => {
        if (expandedProblem === problemId) {
            setExpandedProblem(null);
            return;
        }

        setExpandedProblem(problemId);

        if (!historyData[problemId]) {
            await fetchRevisionHistory(problemId);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };

    // Format dates
    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const totalRevisions = problems.reduce(
        (total, problem) =>
            total + (Number(problem.revisionCount) || 0),
        0
    );

    return (
        <div className="revision-layout">

            {/* Sidebar */}
            <aside className="revision-sidebar">

                <div className="revision-logo">
                    <Code2 size={28} />
                    <h2>PrepTrack</h2>
                </div>

                <nav>
                    <Link to="/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/problems">
                        <Code2 size={19} />
                        Problems
                    </Link>

                    <Link to="/revisions" className="active">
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

                <div className="revision-sidebar-bottom">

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
                        className="revision-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="revision-main">

                <header className="revision-header">

                    <div>
                        <h1>Revision Tracker</h1>
                        <p>
                            Review your coding problems regularly.
                        </p>
                    </div>

                    <div className="revision-count">
                        <Clock size={19} />
                        {problems.length} Due
                    </div>

                </header>

                {message && (
                    <p className="revision-success">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="revision-error">
                        {error}
                    </p>
                )}

                {/* Revision Summary */}
                <section className="revision-history-summary">

                    <div className="revision-summary-card">
                        <div className="revision-summary-icon">
                            <BookOpen size={23} />
                        </div>

                        <div>
                            <p>Total Problems Due</p>
                            <h2>{problems.length}</h2>
                        </div>
                    </div>

                    <div className="revision-summary-card">
                        <div className="revision-summary-icon">
                            <History size={23} />
                        </div>

                        <div>
                            <p>Total Revisions</p>
                            <h2>{totalRevisions}</h2>
                        </div>
                    </div>

                    <div className="revision-summary-card">
                        <div className="revision-summary-icon">
                            <CalendarDays size={23} />
                        </div>

                        <div>
                            <p>Problems Tracked</p>
                            <h2>{problems.length}</h2>
                        </div>
                    </div>

                </section>

                {/* Information */}
                <section className="revision-info">

                    <CheckCircle size={25} />

                    <div>
                        <h3>Spaced Repetition</h3>
                        <p>
                            Review problems at increasing intervals
                            to strengthen your memory.
                        </p>
                    </div>

                </section>

                {/* Due Revision List */}
                <section className="revision-section">

                    <div className="revision-section-header">
                        <div>
                            <h2>Due Revisions</h2>
                            <p>Problems that need your attention.</p>
                        </div>
                    </div>

                    {loading ? (

                        <p>Loading revisions...</p>

                    ) : problems.length === 0 ? (

                        <div className="no-revisions">
                            <CheckCircle size={45} />
                            <h2>You're all caught up!</h2>
                            <p>
                                No problems are due for revision right now.
                            </p>
                        </div>

                    ) : (

                        <section className="revision-list">

                            {problems.map((problem) => (

                                <div
                                    className="revision-card"
                                    key={problem._id}
                                >

                                    <div className="revision-card-header">

                                        <div>
                                            <h3>{problem.title}</h3>
                                            <p>
                                                {problem.topic} · {problem.platform}
                                            </p>
                                        </div>

                                        <span
                                            className={`revision-difficulty ${(problem.difficulty || "").toLowerCase()}`}
                                        >
                                            {problem.difficulty}
                                        </span>

                                    </div>

                                    <p className="revision-notes">
                                        {problem.notes || "No notes available."}
                                    </p>

                                    <div className="revision-details">

                                        <p>
                                            <strong>Previous reviews:</strong>{" "}
                                            {problem.revisionCount || 0}
                                        </p>

                                        <p>
                                            <strong>Revision interval:</strong>{" "}
                                            {problem.revisionInterval || 1} day(s)
                                        </p>

                                        <p>
                                            <strong>Due date:</strong>{" "}
                                            {formatDate(problem.nextRevisionDate)}
                                        </p>

                                    </div>

                                    {problem.problemLink && (
                                        <a
                                            href={problem.problemLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="revision-problem-link"
                                        >
                                            Open Problem
                                            <ExternalLink size={15} />
                                        </a>
                                    )}

                                    <div className="review-actions">

                                        <button
                                            className="review-hard"
                                            onClick={() =>
                                                handleReview(problem._id, "Hard")
                                            }
                                        >
                                            Hard
                                        </button>

                                        <button
                                            className="review-okay"
                                            onClick={() =>
                                                handleReview(problem._id, "Okay")
                                            }
                                        >
                                            Okay
                                        </button>

                                        <button
                                            className="review-easy"
                                            onClick={() =>
                                                handleReview(problem._id, "Easy")
                                            }
                                        >
                                            Easy
                                        </button>

                                    </div>

                                    {/* Revision History Toggle */}
                                    <button
                                        className="revision-history-toggle"
                                        onClick={() =>
                                            toggleHistory(problem._id)
                                        }
                                    >
                                        <History size={17} />

                                        {expandedProblem === problem._id
                                            ? "Hide Revision History"
                                            : "View Revision History"}

                                        {expandedProblem === problem._id
                                            ? <ChevronUp size={17} />
                                            : <ChevronDown size={17} />}
                                    </button>

                                    {/* Revision History Content */}
                                    {expandedProblem === problem._id && (

                                        <div className="revision-history-content">

                                            <h4>
                                                <History size={18} />
                                                Review Timeline
                                            </h4>

                                            {historyLoading &&
                                            !historyData[problem._id] ? (

                                                <p>Loading revision history...</p>

                                            ) : historyData[problem._id] ? (

                                                historyData[problem._id].history.length === 0 ? (

                                                    <p className="revision-history-empty">
                                                        No review history available yet.
                                                    </p>

                                                ) : (

                                                    <div className="revision-timeline">

                                                        {historyData[problem._id].history.map(
                                                            (item, index) => (

                                                                <div
                                                                    className="revision-timeline-item"
                                                                    key={`${item._id || item.revisionNumber}-${index}`}
                                                                >

                                                                    <div className="revision-timeline-marker">
                                                                        <CheckCircle size={17} />
                                                                    </div>

                                                                    <div className="revision-timeline-details">

                                                                        <h5>
                                                                            Revision {item.revisionNumber}
                                                                        </h5>

                                                                        <p>
                                                                            Reviewed on{" "}
                                                                            {formatDate(item.reviewedAt)}
                                                                        </p>

                                                                    </div>

                                                                </div>

                                                            )
                                                        )}

                                                    </div>

                                                )

                                            ) : (

                                                <p>
                                                    Unable to load revision history.
                                                </p>

                                            )}

                                        </div>

                                    )}

                                </div>

                            ))}

                        </section>

                    )}

                </section>

            </main>

        </div>
    );
}

export default Revisions;
