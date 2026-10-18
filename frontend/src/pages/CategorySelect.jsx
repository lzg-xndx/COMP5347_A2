// Pick category and seed quiz context before /quiz.
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api.js";
import { useQuiz } from "../state/quizContext.jsx";

export default function CategorySelect() {
  const nav = useNavigate();
  const { dispatch } = useQuiz();
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    api
      .listCategories()
      .then((cats) => {
        if (!mounted) return;
        setCategories(cats);
        setSelected(cats[0] || "");
      })
      .catch((e) => setError(e.message || "Failed to load categories"));
    return () => {
      mounted = false;
    };
  }, []);

  const start = () => {
    dispatch({ type: "RESET" });
    dispatch({ type: "SET_CATEGORY", category: selected });
    nav("/quiz");
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <h2 style={{ margin: "8px 0" }}>Choose a category</h2>
      <div className="card">
        {error ? <p className="error">{error}</p> : null}
        {categories.length === 0 ? (
          <p className="muted">No categories yet. Ask an admin to add questions.</p>
        ) : (
          <>
            <label className="muted">Category</label>
            <select
              className="input"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              style={{ marginTop: 6 }}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn btnPrimary" type="button" onClick={start} disabled={!selected}>
                Start quiz
              </button>
            </div>
            <p className="muted" style={{ marginBottom: 0 }}>
              You’ll need to be logged in to submit your attempt.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

