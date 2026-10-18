// Registration form; auto-login after success.
import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../api/api.js";
import { useAuth } from "../state/authContext.jsx";

const schema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters").max(32, "Username is too long"),
    password: z.string().min(6, "Password must be at least 6 characters").max(32, "Password is too long"),
    confirmPassword: z.string().min(1, "Please confirm your password")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export default function Register() {
  const nav = useNavigate();
  const { setToken, isAuthed, authLoading } = useAuth();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: ""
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
        <h2 style={{ margin: "8px 0" }}>Register</h2>
        <div className="card">
          <p className="muted">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (isAuthed) {
    return <Navigate to="/categories" replace />;
  }

  const onSubmit = async (values) => {
    setError("");

    try {
      const data = await api.register({
        username: values.username,
        password: values.password
      });

      setToken(data.token);
      nav("/home", { replace: true });
    } catch (e) {
      setError(e.message || "Register failed");
    }
  };

  return (
    <div className="y2k-layout y2k-login-layout">
      <div className="y2k-gray-panel">
        <div className="window-header info-header">INFO.TXT</div>
        <div className="y2k-info-content">
          <h1 className="metal-art-text">QUIZ BY TUT15-G6</h1>
          <p className="flash-text">CREATE YOUR PLAYER ACCOUNT</p>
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
        <div className="window-header login-header">REGISTER.EXE</div>
        <div className="card">
          <h2 style={{ marginTop: 0, marginBottom: 8 }}>Create Account</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            Create your account to save attempts and start playing.
          </p>

          {error ? <p className="error">{error}</p> : null}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: 10 }}>
              <label className="muted">USERNAME</label>
              <input
                className="input y2k-input"
                autoComplete="username"
                placeholder="Choose a username"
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
                autoComplete="new-password"
                placeholder="Create a password"
                disabled={isSubmitting}
                {...register("password")}
              />
              {errors.password ? <p className="error">{errors.password.message}</p> : null}
            </div>

            <div style={{ marginBottom: 10 }}>
              <label className="muted">CONFIRM PASSWORD</label>
              <input
                className="input y2k-input"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                disabled={isSubmitting}
                {...register("confirmPassword")}
              />
              {errors.confirmPassword ? <p className="error">{errors.confirmPassword.message}</p> : null}
            </div>

            <button className="btn btnPrimary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "CREATING..." : "CREATE ACCOUNT"}
            </button>
          </form>

          <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
            Already have an account? <Link to="/">Login here</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
