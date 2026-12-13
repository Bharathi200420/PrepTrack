
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Code2,
    RefreshCcw,
    Briefcase,
    BarChart3,
    ClipboardList,
    UserCircle,
    LogOut,
    Save,
    Lock,
    Trash2,
    X,
    ShieldCheck
} from "lucide-react";

import API from "../services/api";
import "../styles/Profile.css";

function Profile() {
    const navigate = useNavigate();

    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

    const [name, setName] = useState(storedUser.name || "");
    const [email, setEmail] = useState(storedUser.email || "");

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [deletePassword, setDeletePassword] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const userInitial = (name || "U").charAt(0).toUpperCase();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/auth/profile");

                setName(response.data.name || "");
                setEmail(response.data.email || "");

            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load profile."
                );
                setMessageType("error");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const showNotification = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    // Update Profile Name
    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            showNotification("Name cannot be empty.", "error");
            return;
        }

        try {
            setSaving(true);

            const response = await API.put("/auth/profile", {
                name: name.trim()
            });

            const updatedUser = {
                ...JSON.parse(localStorage.getItem("user") || "{}"),
                ...response.data.user
            };

            localStorage.setItem("user", JSON.stringify(updatedUser));

            setName(response.data.user.name);

            showNotification("Profile updated successfully!");

        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                "Unable to update profile.",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    // Change Password
    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (newPassword.length < 6) {
            showNotification(
                "New password must contain at least 6 characters.",
                "error"
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            showNotification("New passwords do not match.", "error");
            return;
        }

        try {
            setSaving(true);

            const response = await API.put("/auth/change-password", {
                currentPassword,
                newPassword
            });

            showNotification(
                response.data.message ||
                "Password changed successfully."
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // Require login with the new password.
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            navigate("/login");

        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                "Unable to change password.",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete Account
    const handleDeleteAccount = async (e) => {
        e.preventDefault();

        if (!deletePassword) {
            showNotification(
                "Enter your password to confirm deletion.",
                "error"
            );
            return;
        }

        try {
            setSaving(true);

            await API.delete("/auth/delete-account", {
                data: {
                    password: deletePassword
                }
            });

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            navigate("/login");

        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                "Unable to delete account.",
                "error"
            );

            setSaving(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    return (
        <div className="profile-layout">

            {/* Sidebar */}
            <aside className="profile-sidebar">

                <h2 className="profile-logo">
                    <Code2 size={25} />
                    PrepTrack
                </h2>

                <nav className="profile-nav">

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

                    <Link to="/mock-tests">
                        <ClipboardList size={19} />
                        Mock Tests
                    </Link>

                    <Link to="/profile" className="active">
                        <UserCircle size={19} />
                        Profile
                    </Link>

                </nav>

                <div className="profile-sidebar-bottom">

                    <div className="profile-sidebar-user">

                        <div className="profile-avatar">
                            {userInitial}
                        </div>

                        <div>
                            <h4>{name}</h4>
                            <p>{email}</p>
                        </div>

                    </div>

                    <button
                        className="profile-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="profile-main">

                <header className="profile-header">
                    <div>
                        <h1>My Profile</h1>
                        <p>Manage your personal information and account security.</p>
                    </div>
                </header>

                {message && (
                    <div className={`profile-message ${messageType}`}>
                        {message}
                        <button onClick={() => setMessage("")}>
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Profile Information */}
                <section className="profile-card">

                    <div className="profile-card-heading">
                        <div className="profile-heading-icon">
                            <UserCircle size={23} />
                        </div>

                        <div>
                            <h2>Personal Information</h2>
                            <p>Update your account details.</p>
                        </div>
                    </div>

                    <div className="profile-user-summary">
                        <div className="profile-large-avatar">
                            {userInitial}
                        </div>

                        <div>
                            <h3>{name}</h3>
                            <p>{email}</p>
                        </div>
                    </div>

                    <form onSubmit={handleUpdateProfile}>

                        <div className="profile-form-group">
                            <label>Full Name</label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                value={email}
                                disabled
                            />

                            <small>Email address cannot be changed.</small>
                        </div>

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                    </form>

                </section>

                {/* Change Password */}
                <section className="profile-card">

                    <div className="profile-card-heading">
                        <div className="profile-heading-icon">
                            <Lock size={23} />
                        </div>

                        <div>
                            <h2>Change Password</h2>
                            <p>Update your password to keep your account secure.</p>
                        </div>
                    </div>

                    <form onSubmit={handleChangePassword}>

                        <div className="profile-form-group">
                            <label>Current Password</label>

                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>New Password</label>

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                minLength="6"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>Confirm New Password</label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={saving}
                        >
                            <ShieldCheck size={17} />
                            Update Password
                        </button>

                    </form>

                </section>

                {/* Delete Account */}
                <section className="profile-card profile-danger-card">

                    <div className="profile-card-heading">
                        <div className="profile-danger-icon">
                            <Trash2 size={23} />
                        </div>

                        <div>
                            <h2>Delete Account</h2>
                            <p>Permanently remove your PrepTrack account and associated data.</p>
                        </div>
                    </div>

                    <div className="profile-danger-warning">
                        <strong>Warning:</strong>
                        <p>
                            This action permanently deletes your account,
                            problem records, revision history, company drives,
                            interview notes and mock test records.
                            This action cannot be undone.
                        </p>
                    </div>

                    {!showDeleteConfirm ? (

                        <button
                            type="button"
                            className="profile-delete-button"
                            onClick={() => setShowDeleteConfirm(true)}
                        >
                            <Trash2 size={17} />
                            Delete My Account
                        </button>

                    ) : (

                        <form onSubmit={handleDeleteAccount}>

                            <h3>Confirm Account Deletion</h3>

                            <p>
                                Enter your password to permanently delete
                                your account and all associated records.
                            </p>

                            <div className="profile-form-group">
                                <label>Current Password</label>

                                <input
                                    type="password"
                                    value={deletePassword}
                                    onChange={(e) => setDeletePassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>

                            <div className="profile-danger-actions">

                                <button
                                    type="submit"
                                    className="profile-delete-button"
                                    disabled={saving}
                                >
                                    <Trash2 size={17} />
                                    {saving ? "Deleting..." : "Confirm Delete"}
                                </button>

                                <button
                                    type="button"
                                    className="profile-cancel-button"
                                    onClick={() => {
                                        setShowDeleteConfirm(false);
                                        setDeletePassword("");
                                    }}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>

                    )}

                </section>

            </main>

        </div>
    );
}

export default Profile;
