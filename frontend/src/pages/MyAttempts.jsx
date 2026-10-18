// Authenticated user's past quiz attempts.
import React, { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { useAuth } from "../state/authContext.jsx";

export default function MyAttempts() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadAttempts() {
      if (!token) {
        if (mounted) {
          setRows([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError("");

      try {
        const data = await api.myAttempts({ token });
        if (!mounted) return;

        setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!mounted) return;
        setError(e.message || "Failed to load your attempts");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAttempts();

    return () => {
      mounted = false;
    };
  }, [token]);

  return (
    <div style={{ paddingTop: 16 }}>
      <h2 style={{ margin: "8px 0" }}>My Attempts</h2>

      <div className="card">
        <p className="muted" style={{ marginTop: 0 }}>
          View your own quiz history, including score, category, and submission time.
        </p>

        {loading ? <p className="muted">Loading…</p> : null}
        {error ? <p className="error">{error}</p> : null}
        {!loading && !error && rows.length === 0 ? (
          <p className="muted">You do not have any attempts yet.</p>
        ) : null}

        {!loading && !error && rows.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>
                    #
                  </th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>
                    Score
                  </th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>
                    Category
                  </th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>
                    Answers
                  </th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>
                    Time
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.attemptId || r._id || i}>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>{i + 1}</td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                      <b>{r.score}</b>
                    </td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                      {r.category || "-"}
                    </td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                      {Array.isArray(r.answers) ? r.answers.length : 0}
                    </td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                      {r.createdAt ? new Date(r.createdAt).toLocaleString() : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}