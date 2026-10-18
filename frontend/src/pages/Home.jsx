// Logged-in landing: rules summary and start quiz CTA.
import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const nav = useNavigate();

  const startGame = () => {
    nav("/categories");
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <h2 style={{ margin: "8px 0" }}>Welcome to the MERN Quiz Challenge</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        Test your knowledge across categories and see your ranking on the leaderboard.
      </p>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Game Rules</h3>
        <ul className="muted" style={{ marginTop: 8 }}>
          <li>Each quiz has 6 questions from your chosen category.</li>
          <li>Each question has 4 options and only 1 correct answer.</li>
          <li>Once you confirm an answer, it is locked and cannot be changed.</li>
          <li>Your final score is saved and shown on the leaderboard.</li>
        </ul>

        <p style={{ fontWeight: 600, marginTop: 16 }}>Are you ready to play?</p>
        <div className="row">
          <button className="btn btnPrimary" type="button" onClick={startGame}>
            Start Game
          </button>
          <Link className="btn" to="/leaderboard">
            View Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}

