// Public leaderboard table (all attempts, by score).
import React, { useEffect, useState } from "react";
import { api } from "../api/api.js";

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .leaderboard({ limit: 50 })
      .then((data) => {
        if (!mounted) return;
        setRows(data);
      })
      .catch((e) => setError(e.message || "Failed to load leaderboard"))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div style={{ paddingTop: 16 }}>
      <h2 style={{ margin: "8px 0" }}>Leaderboard</h2>
      <div className="card">
        <p className="muted" style={{ marginTop: 0 }}>
          Policy: showing <b>all attempts</b>, sorted by score (ties allowed).
        </p>
        {loading ? <p className="muted">Loading…</p> : null}
        {error ? <p className="error">{error}</p> : null}
        {!loading && !error && rows.length === 0 ? <p className="muted">No attempts yet.</p> : null}

        {!loading && !error && rows.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>#</th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>Username</th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>Score</th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>Category</th>
                  <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)" }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.attemptId}>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>{i + 1}</td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>{r.username}</td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                      <b>{r.score}</b>
                    </td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>{r.category}</td>
                    <td style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                      {new Date(r.createdAt).toLocaleString()}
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

