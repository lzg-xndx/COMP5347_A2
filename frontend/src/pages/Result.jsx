// Show last submitted score from sessionStorage.
import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuiz } from "../state/quizContext.jsx";

export default function Result() {
  const nav = useNavigate();
  const { dispatch } = useQuiz();

  const result = useMemo(() => {
    const raw = sessionStorage.getItem("comp5347.lastResult");
    return raw ? JSON.parse(raw) : null;
  }, []);

  const reset = () => {
    sessionStorage.removeItem("comp5347.lastResult");
    dispatch({ type: "RESET" });
    nav("/categories");
  };

  if (!result) {
    return (
      <div style={{ paddingTop: 16 }}>
        <h2>Result</h2>
        <p className="muted">No result to show.</p>
        <Link className="btn" to="/categories">
          Start a new quiz
        </Link>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 16 }}>
      <h2 style={{ margin: "8px 0" }}>Final score</h2>
      <div className="card">
        <p style={{ marginTop: 0 }}>
          Category: <b>{result.category}</b>
        </p>
        <p style={{ fontSize: 22, margin: "10px 0" }}>
          Score: <b>{result.score}</b>
        </p>
        <p className="muted" style={{ marginTop: 0 }}>
          Your attempt has been saved.
        </p>
        <div className="row" style={{ marginTop: 12 }}>
          <Link className="btn" to="/leaderboard">
            View leaderboard
          </Link>
          <button className="btn btnPrimary" type="button" onClick={reset}>
            Play again
          </button>
        </div>
      </div>
    </div>
  );
}

