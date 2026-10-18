// In-quiz state: questions, selections, locked answers, navigation index.
import React, { createContext, useContext, useMemo, useReducer } from "react";

const QuizContext = createContext(null);

const initialState = {
  category: "",
  questions: [],
  index: 0,
  selections: {}, // questionId -> selectedOptionIndex
  locked: {}, // questionId -> true when submitted
  submitting: false
};

function reducer(state, action) {
  switch (action.type) {
    case "RESET":
      return { ...initialState };
    case "SET_CATEGORY":
      return { ...state, category: action.category };
    case "SET_QUESTIONS":
      return { ...state, questions: action.questions, index: 0, selections: {}, locked: {} };
    case "SELECT": {
      const qid = String(action.questionId);
      return {
        ...state,
        selections: { ...state.selections, [qid]: action.selectedOptionIndex }
      };
    }
    case "LOCK": {
      const qid = String(action.questionId);
      return { ...state, locked: { ...state.locked, [qid]: true } };
    }
    case "NEXT": {
      const maxIx = Math.max(state.questions.length - 1, 0);
      return { ...state, index: Math.min(state.index + 1, maxIx) };
    }
    case "PREV":
      return { ...state, index: Math.max(state.index - 1, 0) };
    case "SET_INDEX": {
      const maxIx = Math.max(state.questions.length - 1, 0);
      const nextIndex = typeof action.index === "number" ? action.index : 0;
      return { ...state, index: Math.min(Math.max(nextIndex, 0), maxIx) };
    }
    case "SET_SUBMITTING":
      return { ...state, submitting: action.submitting };
    default:
      return state;
  }
}

export function QuizProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error("useQuiz must be used within QuizProvider");
  return ctx;
}

