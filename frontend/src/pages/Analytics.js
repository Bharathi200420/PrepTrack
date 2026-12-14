
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import {
    LayoutDashboard,
    Code2,
    RefreshCcw,
    Briefcase,
    BarChart3,
    ClipboardList,
    LogOut,
    TrendingUp,
    Target,
    Trophy,
    Activity
} from "lucide-react";

import API from "../services/api";
import "../styles/Analytics.css";

function Analytics() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = user.name || "User";
    const userEmail = user.email || "No email available";
    const userInitial = userName.charAt(0).toUpperCase();

    const cacheKey = `analytics_${user._id || user.email || "user"}`;

    // Read cached analytics safely
    const [analytics, setAnalytics] = useState(() => {
        try {
            const cachedData = sessionStorage.getItem(cacheKey);
            return cachedData ? JSON.parse(cachedData) : null;
        } catch {
            return null;
        }
    });

    const [loading, setLoading] = useState(() => {
        try {
            return !sessionStorage.getItem(cacheKey);
        } catch {
            return true;
        }
    });

    const [error, setError] = useState("");

    // Fetch analytics with request cancellation
    const fetchAnalytics = useCallback(async (signal) => {
        try {
            const response = await API.get("/analytics", { signal });

            if (signal?.aborted) return;

            setAnalytics(response.data);

            try {
                sessionStorage.setItem(
                    cacheKey,
                    JSON.stringify(response.data)
                );
            } catch (storageError) {
                console.warn("Unable to cache analytics:", storageError);
            }

            setError("");
        } catch (err) {
            if (
                signal?.aborted ||
                err.name === "CanceledError" ||
                err.code === "ERR_CANCELED"
            ) {
                return;
            }

            console.error("Analytics error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load analytics."
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [cacheKey]);

    // Load analytics when the page mounts
    useEffect(() => {
        const controller = new AbortController();

        fetchAnalytics(controller.signal);

        return () => {
            controller.abort();
        };
    }, [fetchAnalytics]);

    // Retry analytics request
    const handleRetry = () => {
        setLoading(true);
        setError("");
        fetchAnalytics();
    };

    // Logout
    const handleLogout = () => {
        try {
            sessionStorage.removeItem(cacheKey);
        } catch (err) {
            console.warn("Unable to clear analytics cache:", err);
        }

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    const difficultyStats = analytics?.difficultyStats || [];
    const topicStats = analytics?.topicStats || [];
    const weeklyActivity = analytics?.weeklyActivity || [];

    const totalProblems = analytics?.totalProblems || 0;
    const totalRevisions = analytics?.totalRevisions || 0;

    const maxTopicCount = Math.max(
        ...topicStats.map((item) => item.count || 0),
        1
    );

    const maxWeeklyCount = Math.max(
        ...weeklyActivity.map((item) => item.count || 0),
        1
    );

    const getDifficultyCount = (difficulty) => {
        const item = difficultyStats.find(
            (stat) => stat._id === difficulty
        );

        return item ? item.count : 0;
    };

    const getDifficultyPercentage = (difficulty) => {
        if (!totalProblems) return 0;

        return Math.round(
            (getDifficultyCount(difficulty) / totalProblems) * 100
        );
    };

    return (
        <div className="analytics-layout">
            <aside className="analytics-sidebar">
                <h2 className="analytics-logo">
                      <GraduationCap size={32} strokeWidth={2.2} />
                    PrepTrack
                </h2>

                <nav className="analytics-nav">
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

                    <Link to="/analytics" className="active">
                        <BarChart3 size={19} />
                        Analytics
                    </Link>

                    <Link to="/mock-tests">
                        <ClipboardList size={19} />
                        Mock Tests
                    </Link>
                </nav>

                <div className="analytics-sidebar-bottom">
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
                        className="analytics-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="analytics-main">
                <header className="analytics-header">
                    <div>
                        <h1>Analytics</h1>
                        <p>
                            Track your coding progress and performance.
                        </p>
                    </div>
                </header>

                {loading && (
                    <p className="analytics-refreshing">
                        Updating analytics...
                    </p>
                )}

                {error && analytics && (
                    <p className="analytics-refreshing">
                        {error}
                    </p>
                )}

                {!analytics && loading && (
                    <div className="analytics-loading">
                        Loading analytics...
                    </div>
                )}

                {!analytics && !loading && error && (
                    <div className="analytics-loading">
                        <p>{error}</p>
                        <button onClick={handleRetry}>
                            Retry
                        </button>
                    </div>
                )}

                {!analytics && !loading && !error && (
                    <div className="analytics-loading">
                        No analytics data available.
                        <button onClick={handleRetry}>
                            Retry
                        </button>
                    </div>
                )}

                {analytics && (
                    <>
                        <section className="analytics-summary">
                            <div className="analytics-card">
                                <div className="analytics-card-icon purple">
                                    <Code2 size={22} />
                                </div>
                                <span>Total Problems</span>
                                <h2>{totalProblems}</h2>
                            </div>

                            <div className="analytics-card">
                                <div className="analytics-card-icon green">
                                    <Trophy size={22} />
                                </div>
                                <span>Solved Problems</span>
                                <h2>
                                    {getDifficultyCount("Easy") +
                                        getDifficultyCount("Medium") +
                                        getDifficultyCount("Hard")}
                                </h2>
                            </div>

                            <div className="analytics-card">
                                <div className="analytics-card-icon blue">
                                    <RefreshCcw size={22} />
                                </div>
                                <span>Total Revisions</span>
                                <h2>{totalRevisions}</h2>
                            </div>

                            <div className="analytics-card">
                                <div className="analytics-card-icon orange">
                                    <Target size={22} />
                                </div>
                                <span>Topics Practiced</span>
                                <h2>{topicStats.length}</h2>
                            </div>
                        </section>

                        <section className="analytics-grid">
                            <div className="analytics-panel">
                                <div className="analytics-panel-heading">
                                    <div>
                                        <h2>Difficulty Distribution</h2>
                                        <p>Problems by difficulty level</p>
                                    </div>
                                    <TrendingUp size={21} />
                                </div>

                                {["Easy", "Medium", "Hard"].map((difficulty) => (
                                    <div
                                        className="difficulty-item"
                                        key={difficulty}
                                    >
                                        <div className="difficulty-label">
                                            <span>{difficulty}</span>
                                            <strong>
                                                {getDifficultyCount(difficulty)}
                                            </strong>
                                        </div>

                                        <div className="analytics-progress">
                                            <div
                                                className={`analytics-progress-fill ${difficulty.toLowerCase()}`}
                                                style={{
                                                    width: `${getDifficultyPercentage(difficulty)}%`
                                                }}
                                            />
                                        </div>

                                        <small>
                                            {getDifficultyPercentage(difficulty)}%
                                        </small>
                                    </div>
                                ))}
                            </div>

                            <div className="analytics-panel">
                                <div className="analytics-panel-heading">
                                    <div>
                                        <h2>Topic-wise Progress</h2>
                                        <p>Problems practiced by topic</p>
                                    </div>
                                    <Activity size={21} />
                                </div>

                                {topicStats.length === 0 ? (
                                    <p className="analytics-empty">
                                        No topic data available.
                                    </p>
                                ) : (
                                    topicStats.map((topic, index) => (
                                        <div
                                            className="topic-item"
                                            key={topic._id || index}
                                        >
                                            <div className="topic-label">
                                                <span>{topic._id || "Other"}</span>
                                                <strong>{topic.count}</strong>
                                            </div>

                                            <div className="analytics-progress">
                                                <div
                                                    className="analytics-progress-fill topic-fill"
                                                    style={{
                                                        width: `${(topic.count / maxTopicCount) * 100}%`
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>

                        <section className="analytics-panel weekly-panel">
                            <div className="analytics-panel-heading">
                                <div>
                                    <h2>Weekly Coding Activity</h2>
                                    <p>Your recent problem-solving activity</p>
                                </div>
                                <Activity size={21} />
                            </div>

                            {weeklyActivity.length === 0 ? (
                                <p className="analytics-empty">
                                    No weekly activity available yet.
                                </p>
                            ) : (
                                <div className="weekly-chart">
                                    {weeklyActivity.map((day, index) => (
                                        <div
                                            className="weekly-bar-item"
                                            key={day._id || index}
                                        >
                                            <strong>{day.count}</strong>

                                            <div className="weekly-bar-container">
                                                <div
                                                    className="weekly-bar"
                                                    style={{
                                                        height: `${Math.max(
                                                            (day.count / maxWeeklyCount) * 150,
                                                            5
                                                        )}px`
                                                    }}
                                                />
                                            </div>

                                            <span>
                                                {day._id
                                                    ? new Date(day._id).toLocaleDateString(
                                                        "en-IN",
                                                        { weekday: "short" }
                                                    )
                                                    : `Day ${index + 1}`}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Analytics;
