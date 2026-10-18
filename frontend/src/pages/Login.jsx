// Login form; stores JWT and redirects by role.
import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../api/api.js";
import { useAuth } from "../state/authContext.jsx";

const schema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(32, "Username is too long"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long")
});

export default function Login() {
  const nav = useNavigate();
  const location = useLocation();
  const { setToken, isAuthed, authLoading, user } = useAuth();
  const [error, setError] = useState("");
  const notice = location.state?.notice || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: "",
      password: ""
    }
  });

  useEffect(() => {
    document.body.classList.add("y2k-theme");
    return () => {
      document.body.classList.remove("y2k-theme");
    };
  }, []);

  if (authLoading) {
    return (
      <div style={{ paddingTop: 16 }}>
        <h2 style={{ margin: "8px 0" }}>Login</h2>
        <div className="card">
          <p className="muted">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (isAuthed) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/home"} replace />;
  }

  const onSubmit = async (values) => {
    setError("");

    try {
      const data = await api.login(values);
      setToken(data.token);

      if (data.user?.role === "admin") {
        nav("/admin", { replace: true });
      } else {
        nav("/home", { replace: true });
      }
    } catch (e) {
      if (e?.status === 429) {
        setError("Too many login attempts. Please try again in a minute.");
      } else if (e?.status === 401) {
        setError("Invalid username or password.");
      } else if (e?.status === 0) {
        setError("Network error. Please check your connection.");
      } else {
        setError(e.message || "Login failed");
      }
    }
  };

  return (
    <div className="y2k-layout y2k-login-layout">
      <div className="y2k-gray-panel">
        <div className="window-header info-header">INFO.TXT</div>
        <div className="y2k-info-content">
          <h1 className="metal-art-text">QUIZ BY TUT15-G6</h1>
          <p className="flash-text">ARE YOU READY TO PLAY?</p>
          <button className="liquid-metal-btn" type="button">
            CONTACT
          </button>
          <div className="contact-detail">
            <p>Comp5347Tut15G6@uni.sydney.edu.au</p>
            <p>EST. 2026 / USYD</p>
          </div>
          <div className="y2k-icons">🌐 💿 ⚡</div>
        </div>
      </div>

      <div className="login-window login-window-strong">
        <div className="window-header login-header">LOGIN.EXE</div>
        <div className="card">
          <h2 style={{ marginTop: 0, marginBottom: 8 }}>Enter Game</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            Sign in to play quizzes and track your score.
          </p>

          {notice ? <p className="muted">{notice}</p> : null}
          {error ? <p className="error">{error}</p> : null}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: 10 }}>
              <label className="muted">USERNAME</label>
              <input
                className="input y2k-input"
                autoComplete="username"
                placeholder="Enter your username"
                disabled={isSubmitting}
                {...register("username")}
              />
              {errors.username ? <p className="error">{errors.username.message}</p> : null}
            </div>

            <div style={{ marginBottom: 10 }}>
              <label className="muted">PASSWORD</label>
              <input
                className="input y2k-input"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                disabled={isSubmitting}
                {...register("password")}
              />
              {errors.password ? <p className="error">{errors.password.message}</p> : null}
            </div>

            <button className="btn btnPrimary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "LOADING..." : "ENTER GAME"}
            </button>
          </form>

          <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
            Do not have an account? <Link to="/register">Create one here</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}