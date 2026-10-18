// Active quiz: load questions, lock answers, submit attempt.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api.js";
import { useAuth } from "../state/authContext.jsx";
import { useQuiz } from "../state/quizContext.jsx";

export default function Quiz() {
  const nav = useNavigate();
  const { token } = useAuth();
  const { state, dispatch } = useQuiz();
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [showFinishReminder, setShowFinishReminder] = useState(false);
  const finishReminderRef = useRef(null);

  useEffect(() => {
    if (!showFinishReminder) return;
    finishReminderRef.current?.focus();
  }, [showFinishReminder]);

  const toFriendlyError = (e, fallback) => {
    if (e?.status === 401) return "Your session has expired. Please login again.";
    if (e?.status === 429) return "Too many requests. Please try again shortly.";
    if (e?.status === 0) return "Network error. Please check your connection.";
    return e?.message || fallback;
  };

  const current = state.questions[state.index];
  const currentId = current?._id;
  const selected = currentId ? state.selections[currentId] : undefined;
  const isLocked = currentId ? Boolean(state.locked[currentId]) : false;

  useEffect(() => {
    if (!state.category) {
      nav("/categories", { replace: true });
      return;
    }
    if (state.questions.length > 0) return;

    let mounted = true;
    api
      .getQuiz({ category: state.category, limit: 6 })
      .then((questions) => {
        if (!mounted) return;
        dispatch({ type: "SET_QUESTIONS", questions });
      })
      .catch((e) => setLoadError(toFriendlyError(e, "Failed to load quiz")));
    return () => {
      mounted = false;
    };
  }, [dispatch, nav, state.category, state.questions.length]);

  const progress = useMemo(() => {
    const total = state.questions.length || 0;
    return total ? `${state.index + 1}/${total}` : "0/0";
  }, [state.index, state.questions.length]);

  const submitCurrent = () => {
    if (!currentId) return;
    if (typeof selected !== "number") return;
    dispatch({ type: "LOCK", questionId: currentId });
  };

  const goNext = () => dispatch({ type: "NEXT" });
  const goPrev = () => dispatch({ type: "PREV" });

  const canFinish = useMemo(() => {
    if (state.questions.length === 0) return false;
    return state.questions.every((q) => state.locked[String(q._id)]);
  }, [state.locked, state.questions]);

  const finish = async () => {
    setSubmitError("");
    dispatch({ type: "SET_SUBMITTING", submitting: true });
    try {
      const answers = state.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: state.selections[q._id]
      }));
      if (answers.some((a) => typeof a.selectedOptionIndex !== "number")) {
        throw new Error("Please answer every question before finishing.");
      }
      const data = await api.submitQuiz({ token, category: state.category, answers });
      sessionStorage.setItem("comp5347.lastResult", JSON.stringify({ ...data, category: state.category }));
      nav("/result");
    } catch (e) {
      setSubmitError(toFriendlyError(e, "Submit failed"));
    } finally {
      dispatch({ type: "SET_SUBMITTING", submitting: false });
    }
  };

  if (loadError) {
    return (
      <div style={{ paddingTop: 16 }}>
        <h2>Quiz</h2>
        <p className="error">{loadError}</p>
      </div>
    );
  }

  if (!current) {
    return (
      <div style={{ paddingTop: 16 }}>
        <h2>Quiz</h2>
        <p className="muted">Loading…</p>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 16 }}>
      <header style={{ marginBottom: 24 }}>
        <h2 style={{ margin: "0 0 8px" }}>{state.category} Quiz</h2>
        <div className="quiz-progress-meta">
          <span className="muted quiz-progress-label">{progress} Questions</span>
          <div className="quiz-step-dots" role="group" aria-label="All questions">
            {state.questions.map((q, i) => {
              const locked = Boolean(state.locked[String(q._id)]);
              const active = i === state.index;
              const labelDone = locked ? "confirmed" : "not confirmed";
              return (
                <button
                  key={q._id}
                  type="button"
                  className={`quiz-step-dot ${locked ? "quiz-step-dot--done" : "quiz-step-dot--todo"}${active ? " quiz-step-dot--current" : ""}`}
                  onClick={() => dispatch({ type: "SET_INDEX", index: i })}
                  title={`Question ${i + 1}: ${labelDone}`}
                  aria-label={`Question ${i + 1}, ${labelDone}${active ? ", current" : ""}`}
                  aria-current={active ? "step" : undefined}
                />
              );
            })}
          </div>
        </div>
        <div style={{ background: "var(--border)", height: 6, borderRadius: 3, marginTop: 8 }}>
          <div
            style={{
              background: "var(--primary)",
              height: "100%",
              borderRadius: 3,
              width: `${((state.index + 1) / state.questions.length) * 100}%`,
              transition: "width 0.3s"
            }}
          />
        </div>
      </header>

      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: 20 }}>{current.text}</h3>

        <div style={{ display: "grid", gap: 12 }}>
          {current.options.map((opt, idx) => {
            const isSelected = selected === idx;
            return (
              <div
                key={idx}
                className={`option-card ${isSelected ? "selected" : ""} ${isLocked ? "locked" : ""}`}
                onClick={() => !isLocked && dispatch({ type: "SELECT", questionId: currentId, selectedOptionIndex: idx })}
              >
                <input type="radio" readOnly checked={isSelected} style={{ marginRight: 12, transform: "scale(1.2)" }} />
                <span style={{ fontWeight: isSelected ? 600 : 400 }}>{opt}</span>
              </div>
            );
          })}
        </div>

        <div className="quiz-footer-wrap">
          <div className="admin-question-actions quiz-footer-actions">
            <button className="btn admin-action-edit" type="button" onClick={goPrev} disabled={state.index === 0}>
              ← Back
            </button>
            <button
              className="btn admin-action-disable"
              type="button"
              onClick={goNext}
              disabled={state.index >= state.questions.length - 1}
            >
              Next →
            </button>
            {!isLocked ? (
              <button className="btn admin-action-delete" type="button" onClick={submitCurrent} disabled={typeof selected !== "number"}>
                Confirm Answer
              </button>
            ) : state.index === state.questions.length - 1 ? (
              <button
                className="btn btnPrimary admin-create-success"
                type="button"
                disabled={state.submitting}
                onClick={() => {
                  if (!canFinish) {
                    setShowFinishReminder(true);
                    return;
                  }
                  finish();
                }}
              >
                {state.submitting ? "Saving..." : "Finish Quiz"}
              </button>
            ) : (
              <span className="quiz-footer-locked-msg ok">✓ Answer Locked</span>
            )}
          </div>
        </div>

        {submitError ? <p className="error quiz-footer-error">{submitError}</p> : null}
      </div>

      {showFinishReminder ? (
        <div
          className="quiz-modal-backdrop"
          ref={finishReminderRef}
          tabIndex={-1}
          onClick={() => setShowFinishReminder(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowFinishReminder(false);
          }}
          role="presentation"
        >
          <div
            className="card quiz-modal-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-finish-reminder-title"
          >
            <h3 className="quiz-modal-title" id="quiz-finish-reminder-title">
              Not ready yet
            </h3>
            <p className="quiz-modal-lead">Please complete all questions.</p>
            <p className="quiz-modal-hint muted">
              Confirm each answer on every question before finishing the quiz.
            </p>
            <div className="quiz-modal-actions">
              <button className="btn btnPrimary" type="button" onClick={() => setShowFinishReminder(false)}>
                OK
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

