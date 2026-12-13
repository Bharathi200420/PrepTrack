import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Code2,
    RefreshCcw,
    Briefcase,
    BarChart3,
    ClipboardList,
    LogOut,
    CheckCircle,
    Clock,
    Target,
    Lightbulb,
    ArrowRight,
    BookOpen,
    UserCircle,
    Pencil,
    Save,
    X,
    Flame,
    Trophy,
    CalendarCheck
} from "lucide-react";

import API from "../services/api";
import "../styles/Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const userName = user.name || "User";
    const userEmail = user.email || "No email available";
    const userInitial = userName.charAt(0).toUpperCase();

    const cacheKey = `dashboard_stats_${user._id || user.id || user.email || "user"}`;

    const [stats, setStats] = useState(() => {
        try {
            const cachedStats = sessionStorage.getItem(cacheKey);
            return cachedStats ? JSON.parse(cachedStats) : null;
        } catch {
            return null;
        }
    });

    const [error, setError] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    // Daily Goal State
    const [editingGoal, setEditingGoal] = useState(false);
    const [goalInput, setGoalInput] = useState(
        String(stats?.dailyGoal || 3)
    );
    const [savingGoal, setSavingGoal] = useState(false);
    const [goalMessage, setGoalMessage] = useState("");
    const [goalError, setGoalError] = useState("");

    // Smart Revision Reminder State
    const [revisionData, setRevisionData] = useState({
        totalReminders: 0,
        overdue: 0,
        dueToday: 0,
        upcoming: 0,
        reminders: []
    });

    const [revisionLoading, setRevisionLoading] = useState(false);
    const [reviewingId, setReviewingId] = useState("");
    const [revisionError, setRevisionError] = useState("");

    // Fetch Dashboard Statistics
    useEffect(() => {
        let active = true;

        const fetchDashboard = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                setRefreshing(true);

                const response = await API.get("/dashboard/stats");

                if (!active) return;

                setStats(response.data);

                setGoalInput(
                    String(response.data.dailyGoal || 3)
                );

                sessionStorage.setItem(
                    cacheKey,
                    JSON.stringify(response.data)
                );

                setError("");

            } catch (err) {
                if (!active) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to refresh dashboard data."
                );

            } finally {
                if (active) {
                    setRefreshing(false);
                }
            }
        };

        fetchDashboard();

        return () => {
            active = false;
        };
    }, [navigate, cacheKey]);

    // Fetch Smart Revision Reminders
    const fetchRevisionReminders = async () => {
        try {
            setRevisionLoading(true);

            const response = await API.get(
                "/problems/revision-reminders"
            );

            setRevisionData(response.data);
            setRevisionError("");

        } catch (err) {
            setRevisionError(
                err.response?.data?.message ||
                "Unable to load revision reminders."
            );

        } finally {
            setRevisionLoading(false);
        }
    };

    // Load Revision Reminders
    useEffect(() => {
        fetchRevisionReminders();
    }, []);

    // Mark Problem as Reviewed
    const handleMarkReviewed = async (problemId) => {
        try {
            setReviewingId(problemId);
            setRevisionError("");

            await API.put(
                `/problems/${problemId}/review`
            );

            await fetchRevisionReminders();

        } catch (err) {
            setRevisionError(
                err.response?.data?.message ||
                "Unable to update revision."
            );

        } finally {
            setReviewingId("");
        }
    };

    // Save Daily Goal
    const handleSaveGoal = async () => {
        const newGoal = Number(goalInput);

        if (
            !Number.isInteger(newGoal) ||
            newGoal < 1 ||
            newGoal > 100
        ) {
            setGoalError(
                "Enter a whole number between 1 and 100."
            );
            return;
        }

        try {
            setSavingGoal(true);
            setGoalError("");
            setGoalMessage("");

            const response = await API.put(
                "/dashboard/daily-goal",
                {
                    dailyGoal: newGoal
                }
            );

            const updatedStats = {
                ...stats,
                dailyGoal: response.data.dailyGoal,
                dailyProgress: Math.min(
                    Math.round(
                        (stats.todaySolved / response.data.dailyGoal) * 100
                    ),
                    100
                ),
                remainingToday: Math.max(
                    response.data.dailyGoal - stats.todaySolved,
                    0
                ),
                goalCompleted:
                    stats.todaySolved >= response.data.dailyGoal
            };

            setStats(updatedStats);

            sessionStorage.setItem(
                cacheKey,
                JSON.stringify(updatedStats)
            );

            setGoalInput(String(response.data.dailyGoal));
            setEditingGoal(false);
            setGoalMessage("Daily goal updated successfully.");

        } catch (err) {
            setGoalError(
                err.response?.data?.message ||
                "Unable to update daily goal."
            );

        } finally {
            setSavingGoal(false);
        }
    };

    const handleCancelGoal = () => {
        setGoalInput(String(stats?.dailyGoal || 3));
        setEditingGoal(false);
        setGoalError("");
        setGoalMessage("");
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        Object.keys(sessionStorage)
            .filter((key) => key.startsWith("dashboard_stats_"))
            .forEach((key) => sessionStorage.removeItem(key));

        navigate("/login");
    };

    const isActive = (path) => location.pathname === path;

    // Prevent accessing stats before they load
    if (!stats) {
        return (
            <div className="dashboard-message">
                {error || "Loading dashboard..."}
            </div>
        );
    }

    // Daily Goal Values
    const dailyGoal = stats.dailyGoal || 3;
    const todaySolved = stats.todaySolved || 0;
    const dailyProgress = stats.dailyProgress || 0;

    const remainingToday = stats.remainingToday ?? Math.max(
        dailyGoal - todaySolved,
        0
    );

    const goalCompleted = stats.goalCompleted || false;

    // Streak Values
    const currentStreak = stats.currentStreak || 0;
    const longestStreak = stats.longestStreak || 0;
    const activeDays = stats.activeDays || 0;

    // Topic Progress
    const topicProgress = Array.isArray(stats?.topicProgress)
        ? stats.topicProgress
        : [];

    // Milestones and Badges
    const badges = Array.isArray(stats.badges)
        ? stats.badges
        : [];

    const earnedBadges = badges.filter(
        (badge) => badge.earned
    ).length;

    // Weak Topic Suggestions
    const weakTopics = topicProgress
        .map((topic) => {
            const total = Number(topic.total) || 0;
            const solved = Number(topic.solved) || 0;
            const remaining = Math.max(total - solved, 0);

            const completionRate = total > 0
                ? Math.round((solved / total) * 100)
                : 0;

            return {
                name: topic._id || "General",
                total,
                solved,
                remaining,
                completionRate
            };
        })
        .filter(
            (topic) =>
                topic.total > 0 &&
                topic.remaining > 0 &&
                topic.completionRate < 60
        )
        .sort(
            (a, b) => a.completionRate - b.completionRate
        );

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-logo">
                    <Code2 size={28} />
                    <h2>PrepTrack</h2>
                </div>

                <nav className="sidebar-nav">

                    <Link
                        to="/dashboard"
                        className={isActive("/dashboard") ? "active" : ""}
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link
                        to="/problems"
                        className={isActive("/problems") ? "active" : ""}
                    >
                        <Code2 size={19} />
                        Problems
                    </Link>

                    <Link
                        to="/revisions"
                        className={isActive("/revisions") ? "active" : ""}
                    >
                        <RefreshCcw size={19} />
                        Revisions
                    </Link>

                    <Link
                        to="/drives"
                        className={isActive("/drives") ? "active" : ""}
                    >
                        <Briefcase size={19} />
                        Company Drives
                    </Link>

                    <Link
                        to="/analytics"
                        className={isActive("/analytics") ? "active" : ""}
                    >
                        <BarChart3 size={19} />
                        Analytics
                    </Link>

                    <Link
                        to="/mock-tests"
                        className={isActive("/mock-tests") ? "active" : ""}
                    >
                        <ClipboardList size={19} />
                        Mock Tests
                    </Link>

                    <Link
                        to="/profile"
                        className={isActive("/profile") ? "active" : ""}
                    >
                        <UserCircle size={19} />
                        Profile
                    </Link>

                </nav>

                <div className="sidebar-bottom">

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
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                <header className="dashboard-header">

                    <div>
                        <h1>Dashboard</h1>
                        <p>Track your placement preparation progress.</p>
                    </div>

                    <div className="user-profile">
                        <div className="user-avatar">
                            {userInitial}
                        </div>
                        <span>{userName}</span>
                    </div>

                </header>

                {refreshing && (
                    <p className="dashboard-refresh-message">
                        Updating dashboard...
                    </p>
                )}

                {error && (
                    <p className="dashboard-error-message">
                        {error} Showing previously loaded data.
                    </p>
                )}

                {/* Welcome Section */}
                <section className="welcome-section">
                    <h2>Welcome back, {userName}!</h2>
                    <p>
                        Keep learning, keep practicing, and stay consistent.
                    </p>
                </section>

                {/* Daily Goal Tracker */}
                <section className="dashboard-card daily-goal-card">

                    <div className="daily-goal-header">

                        <div className="daily-goal-title">
                            <div className="daily-goal-icon">
                                <Flame size={24} />
                            </div>

                            <div>
                                <h3>Daily Goal Tracker</h3>
                                <p>Build consistency one problem at a time.</p>
                            </div>
                        </div>

                        {!editingGoal && (
                            <button
                                className="daily-goal-edit"
                                onClick={() => {
                                    setEditingGoal(true);
                                    setGoalMessage("");
                                    setGoalError("");
                                }}
                            >
                                <Pencil size={16} />
                                Edit Goal
                            </button>
                        )}

                    </div>

                    <div className="daily-goal-content">

                        <div className="daily-goal-count">
                            <h2>
                                {todaySolved}
                                <span> / {dailyGoal}</span>
                            </h2>

                            <p>Problems solved today</p>
                        </div>

                        <div className="daily-goal-percentage">
                            {dailyProgress}%
                        </div>

                    </div>

                    <div className="daily-goal-progress">
                        <div
                            className="daily-goal-progress-fill"
                            style={{
                                width: `${dailyProgress}%`
                            }}
                        />
                    </div>

                    <div className="daily-goal-footer">

                        {goalCompleted ? (
                            <p className="daily-goal-success">
                                <CheckCircle size={17} />
                                Congratulations! Daily goal completed.
                            </p>
                        ) : (
                            <p>
                                <Target size={17} />
                                {remainingToday} more problem
                                {remainingToday !== 1 ? "s" : ""}
                                to reach your goal.
                            </p>
                        )}

                    </div>

                    {editingGoal && (

                        <div className="daily-goal-editor">

                            <label htmlFor="dailyGoalInput">
                                Set your daily target
                            </label>

                            <input
                                id="dailyGoalInput"
                                type="number"
                                min="1"
                                max="100"
                                value={goalInput}
                                onChange={(e) => {
                                    setGoalInput(e.target.value);
                                    setGoalError("");
                                }}
                                placeholder="Enter daily target"
                            />

                            <div className="daily-goal-actions">

                                <button
                                    className="daily-goal-save"
                                    onClick={handleSaveGoal}
                                    disabled={savingGoal}
                                >
                                    <Save size={16} />
                                    {savingGoal ? "Saving..." : "Save Goal"}
                                </button>

                                <button
                                    className="daily-goal-cancel"
                                    onClick={handleCancelGoal}
                                    disabled={savingGoal}
                                >
                                    <X size={16} />
                                    Cancel
                                </button>

                            </div>

                        </div>

                    )}

                    {goalMessage && (
                        <p className="daily-goal-message">
                            {goalMessage}
                        </p>
                    )}

                    {goalError && (
                        <p className="daily-goal-error">
                            {goalError}
                        </p>
                    )}

                </section>

                {/* Daily Solving Streak Tracker */}
                <section className="dashboard-card streak-card">

                    <div className="streak-header">
                        <div className="streak-title">
                            <div className="streak-main-icon">
                                <Flame size={25} />
                            </div>

                            <div>
                                <h3>Daily Solving Streak</h3>
                                <p>Keep your problem-solving momentum alive!</p>
                            </div>
                        </div>

                        <span className="streak-status">
                            {currentStreak > 0 ? "Active" : "Start Today"}
                        </span>
                    </div>

                    <div className="streak-stats-grid">

                        <div className="streak-stat-item current">
                            <div className="streak-stat-icon">
                                <Flame size={22} />
                            </div>
                            <h2>{currentStreak}</h2>
                            <p>Current Streak</p>
                            <span>
                                {currentStreak === 1
                                    ? "day"
                                    : "consecutive days"}
                            </span>
                        </div>

                        <div className="streak-stat-item">
                            <div className="streak-stat-icon">
                                <Trophy size={22} />
                            </div>
                            <h2>{longestStreak}</h2>
                            <p>Longest Streak</p>
                            <span>Personal best</span>
                        </div>

                        <div className="streak-stat-item">
                            <div className="streak-stat-icon">
                                <CalendarCheck size={22} />
                            </div>
                            <h2>{activeDays}</h2>
                            <p>Active Days</p>
                            <span>Total days practiced</span>
                        </div>

                    </div>

                    <div className="streak-footer">
                        {currentStreak > 0 ? (
                            <>
                                <Flame size={17} />
                                You're on a {currentStreak}-day streak.
                                Keep going!
                            </>
                        ) : (
                            <>
                                <Target size={17} />
                                Solve a problem today to start your streak.
                            </>
                        )}
                    </div>

                </section>

                {/* Milestones and Badges */}
                <section className="dashboard-card milestones-card">

                    <div className="milestones-header">
                        <div className="milestones-title">
                            <div className="milestones-icon">
                                <Trophy size={24} />
                            </div>

                            <div>
                                <h3>Milestones & Badges</h3>
                                <p>
                                    Celebrate your placement preparation achievements.
                                </p>
                            </div>
                        </div>

                        <span className="milestones-count">
                            {earnedBadges} / {badges.length} Earned
                        </span>
                    </div>

                    {badges.length === 0 ? (
                        <p className="milestones-empty">
                            Your milestones will appear here as you make progress.
                        </p>
                    ) : (
                        <div className="badges-grid">

                            {badges.map((badge) => (

                                <div
                                    className={`badge-card ${
                                        badge.earned ? "earned" : "locked"
                                    }`}
                                    key={badge.id}
                                >

                                    <div className="badge-card-top">

                                        <div className="badge-trophy">
                                            <Trophy size={25} />
                                        </div>

                                        <span className="badge-status">
                                            {badge.earned ? "Earned" : "Locked"}
                                        </span>

                                    </div>

                                    <h4>{badge.title}</h4>

                                    <p>{badge.description}</p>

                                    <div className="badge-progress-info">
                                        <span>Progress</span>

                                        <strong>
                                            {badge.progress} / {badge.target}
                                        </strong>
                                    </div>

                                    <div className="badge-progress">
                                        <div
                                            className="badge-progress-fill"
                                            style={{
                                                width: `${
                                                    badge.target > 0
                                                        ? Math.min(
                                                            (badge.progress / badge.target) * 100,
                                                            100
                                                        )
                                                        : 0
                                                }%`
                                            }}
                                        />
                                    </div>

                                    {badge.earned && badge.earnedAt && (
                                        <span className="badge-earned-date">
                                            <CheckCircle size={14} />
                                            Earned on{" "}
                                            {new Date(
                                                badge.earnedAt
                                            ).toLocaleDateString()}
                                        </span>
                                    )}

                                </div>

                            ))}

                        </div>
                    )}

                </section>

                {/* Smart Revision Reminder */}
                <section className="dashboard-card revision-reminder-card">

                    <div className="revision-reminder-header">

                        <div className="revision-reminder-title">
                            <div className="revision-reminder-icon">
                                <RefreshCcw size={23} />
                            </div>

                            <div>
                                <h3>Smart Revision Reminder</h3>
                                <p>
                                    Stay on track with your problem revision schedule.
                                </p>
                            </div>
                        </div>

                        <button
                            className="revision-refresh-button"
                            onClick={fetchRevisionReminders}
                            disabled={revisionLoading}
                        >
                            <RefreshCcw size={16} />
                            {revisionLoading ? "Refreshing..." : "Refresh"}
                        </button>

                    </div>

                    <div className="revision-summary-grid">

                        <div className="revision-summary-item">
                            <h2>{revisionData.overdue}</h2>
                            <p>Overdue</p>
                        </div>

                        <div className="revision-summary-item">
                            <h2>{revisionData.dueToday}</h2>
                            <p>Due Today</p>
                        </div>

                        <div className="revision-summary-item">
                            <h2>{revisionData.upcoming}</h2>
                            <p>Upcoming</p>
                        </div>

                    </div>

                    {revisionError && (
                        <p className="revision-error">
                            {revisionError}
                        </p>
                    )}

                    {revisionLoading && revisionData.reminders.length === 0 ? (

                        <p className="revision-empty">
                            Loading revision reminders...
                        </p>

                    ) : revisionData.reminders.length === 0 ? (

                        <div className="revision-empty">
                            <CheckCircle size={30} />
                            <h4>You're all caught up!</h4>
                            <p>No pending revisions at the moment.</p>
                        </div>

                    ) : (

                        <div className="revision-reminder-list">

                            {revisionData.reminders.map((problem) => (

                                <div
                                    className="revision-reminder-item"
                                    key={problem._id}
                                >

                                    <div className="revision-problem-info">

                                        <h4>{problem.title}</h4>

                                        <p>
                                            {problem.topic} · {problem.difficulty}
                                        </p>

                                        <span>
                                            Revision date:{" "}
                                            {new Date(
                                                problem.nextRevisionDate
                                            ).toLocaleDateString()}
                                        </span>

                                    </div>

                                    <div className="revision-problem-action">

                                        <span
                                            className={`revision-status ${problem.reminderStatus
                                                .toLowerCase()
                                                .replace(" ", "-")}`}
                                        >
                                            {problem.reminderStatus}
                                        </span>

                                        <button
                                            className="revision-reviewed-button"
                                            onClick={() =>
                                                handleMarkReviewed(problem._id)
                                            }
                                            disabled={reviewingId === problem._id}
                                        >
                                            <CheckCircle size={15} />

                                            {reviewingId === problem._id
                                                ? "Updating..."
                                                : "Mark Reviewed"}
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Summary Cards */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <Target size={23} />
                        </div>
                        <p>Total Problems</p>
                        <h2>{stats.totalProblems}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <CheckCircle size={23} />
                        </div>
                        <p>Solved Problems</p>
                        <h2>{stats.status.solved}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <Clock size={23} />
                        </div>
                        <p>Due Revisions</p>
                        <h2>{stats.dueRevisions}</h2>
                    </div>

                </section>

                {/* Difficulty and Status */}
                <section className="content-grid">

                    <div className="dashboard-card">
                        <h3>Difficulty Distribution</h3>

                        <div className="difficulty-row">
                            <span>Easy</span>
                            <strong>{stats.difficulty.easy}</strong>
                        </div>

                        <div className="difficulty-row">
                            <span>Medium</span>
                            <strong>{stats.difficulty.medium}</strong>
                        </div>

                        <div className="difficulty-row">
                            <span>Hard</span>
                            <strong>{stats.difficulty.hard}</strong>
                        </div>
                    </div>

                    <div className="dashboard-card">
                        <h3>Problem Status</h3>

                        <div className="difficulty-row">
                            <span>Solved</span>
                            <strong>{stats.status.solved}</strong>
                        </div>

                        <div className="difficulty-row">
                            <span>Attempted</span>
                            <strong>{stats.status.attempted}</strong>
                        </div>

                        <div className="difficulty-row">
                            <span>Revisit</span>
                            <strong>{stats.status.revisit}</strong>
                        </div>
                    </div>

                </section>

                {/* Topic-wise Progress */}
                <section className="dashboard-card topic-card">

                    <h3>Topic-wise Progress</h3>

                    {topicProgress.length === 0 ? (
                        <p>
                            No problems added yet. Start tracking your progress!
                        </p>
                    ) : (
                        topicProgress.map((topic) => (
                            <div className="topic-row" key={topic._id}>
                                <span>{topic._id}</span>
                                <span>
                                    {topic.solved}/{topic.total} solved
                                </span>
                            </div>
                        ))
                    )}

                </section>

                {/* Weak Topic Suggestions */}
                <section className="dashboard-card weak-topics-card">

                    <div className="weak-topics-header">
                        <div className="weak-topics-title">
                            <div className="weak-topics-icon">
                                <Lightbulb size={22} />
                            </div>

                            <div>
                                <h3>Weak-Topic Suggestions</h3>
                                <p>
                                    Focus on topics that need more practice.
                                </p>
                            </div>
                        </div>

                        <span className="weak-topics-count">
                            {weakTopics.length} topics
                        </span>
                    </div>

                    {weakTopics.length === 0 ? (

                        <div className="weak-topics-empty">
                            <CheckCircle size={30} />

                            <div>
                                <h4>No critical weak topics!</h4>
                                <p>
                                    Keep practising consistently and
                                    maintain your progress.
                                </p>
                            </div>
                        </div>

                    ) : (

                        <div className="weak-topics-list">

                            {weakTopics.slice(0, 5).map((topic) => (

                                <div
                                    className="weak-topic-item"
                                    key={topic.name}
                                >

                                    <div className="weak-topic-info">

                                        <div>
                                            <h4>{topic.name}</h4>

                                            <span>
                                                {topic.solved} of {topic.total} problems solved
                                            </span>
                                        </div>

                                        <span className="weak-topic-percentage">
                                            {topic.completionRate}%
                                        </span>

                                    </div>

                                    <div className="weak-topic-progress">
                                        <div
                                            className="weak-topic-progress-fill"
                                            style={{
                                                width: `${topic.completionRate}%`
                                            }}
                                        />
                                    </div>

                                    <div className="weak-topic-recommendation">
                                        <BookOpen size={15} />

                                        <span>
                                            Practise {topic.remaining} more
                                            problem{topic.remaining > 1 ? "s" : ""}
                                            in this topic.
                                        </span>
                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                    <Link
                        to="/problems"
                        className="weak-topics-action"
                    >
                        Practise Problems
                        <ArrowRight size={17} />
                    </Link>

                </section>

            </main>

        </div>
    );
}

export default Dashboard;