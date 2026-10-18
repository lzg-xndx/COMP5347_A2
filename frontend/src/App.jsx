// App shell: navbar, route guards, page routes.
import React from "react";
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import DarkModeToggle from "./components/DarkModeToggle.jsx";
import { QuizProvider } from "./state/quizContext.jsx";
import { useAuth } from "./state/authContext.jsx";

import Home from "./pages/Home.jsx";
import CategorySelect from "./pages/CategorySelect.jsx";
import Quiz from "./pages/Quiz.jsx";
import Result from "./pages/Result.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MyAttempts from "./pages/MyAttempts.jsx";
import QuestionList from "./pages/Admin/QuestionList.jsx";
import AddQuestion from "./pages/Admin/AddQuestion.jsx";

// Require logged-in non-admin user.
function AuthedOnly({ children }) {
  const { isAuthed, authLoading, user } = useAuth();

  if (authLoading) {
    return <p className="muted">Checking authentication...</p>;
  }

  if (!isAuthed) {
    return <Navigate to="/" replace />;
  }

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

// Login/register only when not authenticated.
function GuestOnly({ children }) {
  const { isAuthed, authLoading, user } = useAuth();

  if (authLoading) {
    return <p className="muted">Checking authentication...</p>;
  }

  if (isAuthed) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/home"} replace />;
  }

  return children;
}

// Admin dashboard routes only.
function AdminOnly({ children }) {
  const { isAuthed, authLoading, user } = useAuth();

  if (authLoading) {
    return <p className="muted">Checking authentication...</p>;
  }

  if (!isAuthed) {
    return <Navigate to="/" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  return children;
}

export default function App() {
  const nav = useNavigate();
  const { isAuthed, logout, user } = useAuth();

  const logoTarget = !isAuthed ? "/" : user?.role === "admin" ? "/admin" : "/home";

  return (
    <div className="app-wrapper">
      <header className="navbar-wrapper">
        <div className="navbar-content">
          <div className="nav-left">
            <Link to={logoTarget} className="logo">
              COMP5347 Quiz
            </Link>

            {isAuthed ? (
              <div className="nav-links">
                {user?.role === "admin" ? (
                  <>
                    <NavLink
                      to="/admin"
                      end
                      className={({ isActive }) => (isActive ? "nav-active" : undefined)}
                    >
                      Questions
                    </NavLink>

                    <NavLink
                      to="/admin/new"
                      className={({ isActive }) => (isActive ? "nav-active" : undefined)}
                    >
                      Add Question
                    </NavLink>
                  </>
                ) : (
                  <>
                    <NavLink
                      to="/categories"
                      className={({ isActive }) => (isActive ? "nav-active" : undefined)}
                    >
                      Play
                    </NavLink>

                    <NavLink
                      to="/attempts"
                      className={({ isActive }) => (isActive ? "nav-active" : undefined)}
                    >
                      My Attempts
                    </NavLink>

                    <NavLink
                      to="/leaderboard"
                      className={({ isActive }) => (isActive ? "nav-active" : undefined)}
                    >
                      Leaderboard
                    </NavLink>
                  </>
                )}
              </div>
            ) : null}
          </div>

          <div className="nav-right">
            <DarkModeToggle />

            {isAuthed ? (
              <div className="user-section">
                <span className="user-name">Welcome, {user?.username || "User"}</span>
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    logout();
                    nav("/", { replace: true });
                  }}
                  type="button"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="auth-links">
                <Link to="/">Login</Link>
                <Link to="/register" className="btn btnPrimary">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        <QuizProvider>
          <Routes>
            {/* Public pages */}
            <Route
              path="/"
              element={
                <GuestOnly>
                  <Login />
                </GuestOnly>
              }
            />

            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/login" element={<Navigate to="/" replace />} />

            <Route
              path="/register"
              element={
                <GuestOnly>
                  <Register />
                </GuestOnly>
              }
            />

            {/* Normal user pages */}
            <Route
              path="/home"
              element={
                <AuthedOnly>
                  <Home />
                </AuthedOnly>
              }
            />

            <Route
              path="/categories"
              element={
                <AuthedOnly>
                  <CategorySelect />
                </AuthedOnly>
              }
            />

            <Route
              path="/quiz"
              element={
                <AuthedOnly>
                  <Quiz />
                </AuthedOnly>
              }
            />

            <Route
              path="/result"
              element={
                <AuthedOnly>
                  <Result />
                </AuthedOnly>
              }
            />

            <Route
              path="/attempts"
              element={
                <AuthedOnly>
                  <MyAttempts />
                </AuthedOnly>
              }
            />

            {/* Admin pages */}
            <Route
              path="/admin"
              element={
                <AdminOnly>
                  <QuestionList />
                </AdminOnly>
              }
            />

            <Route
              path="/admin/new"
              element={
                <AdminOnly>
                  <AddQuestion />
                </AdminOnly>
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to={!isAuthed ? "/" : user?.role === "admin" ? "/admin" : "/home"}
                  replace
                />
              }
            />
          </Routes>
        </QuizProvider>
      </main>
    </div>
  );
}