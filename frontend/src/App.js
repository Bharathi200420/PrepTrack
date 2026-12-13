
import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Problems from "./pages/Problems";
import Revisions from "./pages/Revisions";
import Drives from "./pages/Drives";
import Analytics from "./pages/Analytics";
import MockTests from "./pages/MockTests";
import Profile from "./pages/Profile";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/problems" element={<Problems />} />
                    <Route path="/revisions" element={<Revisions />} />
                    <Route path="/drives" element={<Drives />} />
                    <Route path="/analytics" element={<Analytics />} />
                    <Route path="/mock-tests" element={<MockTests />} />
                    <Route path="/profile" element={<Profile />} />
                </Route>

                {/* Unknown Routes */}
                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
