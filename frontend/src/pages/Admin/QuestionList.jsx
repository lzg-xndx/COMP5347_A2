// Admin: list, edit, toggle, delete questions with pagination.
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../../api/api.js";
import { useAuth } from "../../state/authContext.jsx";

const QUESTIONS_PER_PAGE = 10;
const NEW_CATEGORY_VALUE = "__new_category__";

const editQuestionSchema = z.object({
  text: z.string().trim().min(5, "Question must be at least 5 characters").max(500),
  option0: z.string().trim().min(1, "Option A is required").max(200),
  option1: z.string().trim().min(1, "Option B is required").max(200),
  option2: z.string().trim().min(1, "Option C is required").max(200),
  option3: z.string().trim().min(1, "Option D is required").max(200),
  correctOptionIndex: z.coerce.number().int().min(0).max(3),
  category: z.string().trim().min(1, "Category is required").max(64),
  isActive: z.boolean().optional()
});

function makeQuestionKey(question) {
  return `${question.text.trim().toLowerCase()}__${question.category.trim().toLowerCase()}`;
}

function EditQuestionForm({ question, questions, categories, onCancel, onSaved }) {
  const [formError, setFormError] = useState("");
  const [customCategory, setCustomCategory] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(editQuestionSchema),
    defaultValues: {
      text: question.text || "",
      option0: question.options?.[0] || "",
      option1: question.options?.[1] || "",
      option2: question.options?.[2] || "",
      option3: question.options?.[3] || "",
      correctOptionIndex: question.correctOptionIndex ?? 0,
      category: question.category || "",
      isActive: question.isActive ?? true
    }
  });

  const categoryValue = watch("category");
  const categoryRegister = register("category");

  const categoryOptions = useMemo(() => {
    const values = categories.filter((category) => category !== "All");
    const allValues = [question.category, customCategory, ...values]
      .filter(Boolean)
      .map((category) => category.trim())
      .filter(Boolean);

    return Array.from(new Set(allValues)).sort();
  }, [categories, question.category, customCategory]);

  const handleCategoryChange = (event) => {
    const selected = event.target.value;

    if (selected === NEW_CATEGORY_VALUE) {
      const newCategory = window.prompt("Enter new category name:");

      if (!newCategory || !newCategory.trim()) {
        setValue("category", categoryValue || question.category || "");
        return;
      }

      const cleaned = newCategory.trim();
      const confirmed = window.confirm(`Create and use new category "${cleaned}"?`);

      if (!confirmed) {
        setValue("category", categoryValue || question.category || "");
        return;
      }

      setCustomCategory(cleaned);
      setValue("category", cleaned, { shouldValidate: true, shouldDirty: true });
      return;
    }

    categoryRegister.onChange(event);
  };

  const onSubmit = async (values) => {
    setFormError("");

    const payload = {
      text: values.text,
      options: [values.option0, values.option1, values.option2, values.option3],
      correctOptionIndex: Number(values.correctOptionIndex),
      category: values.category,
      isActive: values.isActive ?? false
    };

    const duplicate = questions.some((item) => {
      if (item._id === question._id) return false;
      return makeQuestionKey(item) === makeQuestionKey(payload);
    });

    if (duplicate) {
      const duplicateMessage =
        "Duplicate question found. A question with the same text and category already exists. Please modify the question text or category before saving.";

      window.alert(duplicateMessage);
      setFormError(duplicateMessage);
      return;
    }

    try {
      const updated = await api.updateQuestion(question._id, payload);
      onSaved(updated);
    } catch (e) {
      if (e?.status === 409) {
        const duplicateMessage =
          "Duplicate question found. A question with the same text and category already exists. Please modify the question text or category before saving.";

        window.alert(duplicateMessage);
        setFormError(duplicateMessage);
      } else {
        setFormError(e.message || "Failed to update question.");
      }
    }
  };

  return (
    <div className="card">
      <div className="window-header">Edit This Question</div>

      {formError ? <p className="error">⚠ {formError}</p> : null}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="muted">Question Text</label>
          <textarea className="input" rows={3} disabled={isSubmitting} {...register("text")} />
          {errors.text ? <p className="error">{errors.text.message}</p> : null}
        </div>

        <div>
          <label className="muted">Option A</label>
          <input className="input" disabled={isSubmitting} {...register("option0")} />
          {errors.option0 ? <p className="error">{errors.option0.message}</p> : null}
        </div>

        <div>
          <label className="muted">Option B</label>
          <input className="input" disabled={isSubmitting} {...register("option1")} />
          {errors.option1 ? <p className="error">{errors.option1.message}</p> : null}
        </div>

        <div>
          <label className="muted">Option C</label>
          <input className="input" disabled={isSubmitting} {...register("option2")} />
          {errors.option2 ? <p className="error">{errors.option2.message}</p> : null}
        </div>

        <div>
          <label className="muted">Option D</label>
          <input className="input" disabled={isSubmitting} {...register("option3")} />
          {errors.option3 ? <p className="error">{errors.option3.message}</p> : null}
        </div>

        <div>
          <label className="muted">Correct Answer</label>
          <select className="input" disabled={isSubmitting} {...register("correctOptionIndex")}>
            <option value={0}>Option A</option>
            <option value={1}>Option B</option>
            <option value={2}>Option C</option>
            <option value={3}>Option D</option>
          </select>
          {errors.correctOptionIndex ? <p className="error">{errors.correctOptionIndex.message}</p> : null}
        </div>

        <div>
          <label className="muted">Category</label>
          <select
            className="input"
            disabled={isSubmitting}
            name={categoryRegister.name}
            ref={categoryRegister.ref}
            onBlur={categoryRegister.onBlur}
            value={categoryValue}
            onChange={handleCategoryChange}
          >
            <option value="">Select category</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
            <option value={NEW_CATEGORY_VALUE}>+ New Category...</option>
          </select>
          {errors.category ? <p className="error">{errors.category.message}</p> : null}
        </div>

        <p>
          <label className="muted">
            <input type="checkbox" disabled={isSubmitting} {...register("isActive")} /> Active
          </label>
        </p>

        <button className="btn btnPrimary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>

        <button className="btn" type="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default function QuestionList() {
  const { isAuthed, authLoading, user } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await api.listQuestions();
      setQuestions(data);
    } catch (e) {
      setError(e.message || "Failed to load questions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.body.classList.add("y2k-theme");

    return () => {
      document.body.classList.remove("y2k-theme");
    };
  }, []);

  useEffect(() => {
    if (isAuthed && user?.role === "admin") {
      loadQuestions();
    }
  }, [isAuthed, user?.role, loadQuestions]);

  useEffect(() => {
    setCurrentPage(1);
    setEditingQuestionId(null);
  }, [searchText, categoryFilter, statusFilter]);

  const categories = useMemo(() => {
    const values = questions.map((q) => q.category).filter(Boolean);
    return ["All", ...Array.from(new Set(values)).sort()];
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      if (categoryFilter !== "All" && question.category !== categoryFilter) return false;
      if (statusFilter === "Active" && !question.isActive) return false;
      if (statusFilter === "Inactive" && question.isActive) return false;

      if (searchText.trim()) {
        const keyword = searchText.trim().toLowerCase();
        return question.text.toLowerCase().includes(keyword);
      }

      return true;
    });
  }, [questions, categoryFilter, statusFilter, searchText]);

  const totalFiltered = filteredQuestions.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / QUESTIONS_PER_PAGE));

  const paginatedQuestions = useMemo(() => {
    const startIndex = (currentPage - 1) * QUESTIONS_PER_PAGE;
    return filteredQuestions.slice(startIndex, startIndex + QUESTIONS_PER_PAGE);
  }, [filteredQuestions, currentPage]);

  const showingStart = totalFiltered === 0 ? 0 : (currentPage - 1) * QUESTIONS_PER_PAGE + 1;
  const showingEnd = Math.min(currentPage * QUESTIONS_PER_PAGE, totalFiltered);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  if (authLoading) {
    return (
      <div className="card">
        <p className="muted">Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthed) {
    return <Navigate to="/" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  const updateQuestionInState = (updatedQuestion) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question._id === updatedQuestion._id
          ? {
              ...question,
              ...updatedQuestion
            }
          : question
      )
    );
  };

  const handleToggle = async (question) => {
    setActionLoadingId(question._id);
    clearMessages();

    try {
      const updated = await api.toggleQuestion(question._id, !question.isActive);
      updateQuestionInState(updated);
      setMessage("Question status updated.");
    } catch (e) {
      setError(e.message || "Failed to update question status.");
    } finally {
      setActionLoadingId("");
    }
  };

  const handleDelete = async (question) => {
    const confirmed = window.confirm(`Delete this question?\n\n${question.text}`);
    if (!confirmed) return;

    setActionLoadingId(question._id);
    clearMessages();

    try {
      await api.deleteQuestion(question._id);

      setQuestions((currentQuestions) =>
        currentQuestions.filter((item) => item._id !== question._id)
      );

      if (editingQuestionId === question._id) {
        setEditingQuestionId(null);
      }

      setMessage("Question deleted.");
    } catch (e) {
      setError(e.message || "Failed to delete question.");
    } finally {
      setActionLoadingId("");
    }
  };

  const handleEditSaved = (updatedQuestion) => {
    updateQuestionInState(updatedQuestion);
    setEditingQuestionId(null);
    setMessage("Question updated.");
  };

  return (
    <div>
      <h2>Question List</h2>
      <p className="muted">
        Manage existing quiz questions. You can search, filter, edit, delete, and enable or disable questions.
      </p>

      {message ? <p>{message}</p> : null}
      {error ? <p className="error">{error}</p> : null}

      <div className="card">
        <div className="window-header">Question List</div>

        <input
          className="input"
          placeholder="Search questions"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          className="input"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          className="input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active Only</option>
          <option value="Inactive">Inactive Only</option>
        </select>

        <p className="muted">
          Showing {showingStart}-{showingEnd} of {totalFiltered} questions
          {categoryFilter !== "All" ? ` in ${categoryFilter}` : ""}
          {statusFilter !== "All" ? ` (${statusFilter})` : ""}.
        </p>

        {loading ? (
          <p className="muted">Loading questions...</p>
        ) : filteredQuestions.length === 0 ? (
          <p className="muted">No questions found.</p>
        ) : (
          <>
            {paginatedQuestions.map((question) => {
              const isEditing = editingQuestionId === question._id;
              const isActionLoading = actionLoadingId === question._id;

              return (
                <div className="card" key={question._id}>
                  <h3>{question.text}</h3>

                  <p className="muted">
                    Category: {question.category} | Status: {question.isActive ? "Active" : "Inactive"}
                  </p>

                  <ol type="A">
                    {(question.options || []).map((option, index) => (
                      <li key={index}>
                        {option}
                        {index === question.correctOptionIndex ? " ✓" : ""}
                      </li>
                    ))}
                  </ol>

                  <div className="admin-question-actions">
                    <button
                      className="btn admin-action-edit"
                      type="button"
                      disabled={Boolean(actionLoadingId)}
                      onClick={() =>
                        setEditingQuestionId((currentId) =>
                          currentId === question._id ? null : question._id
                        )
                      }
                    >
                      {isEditing ? "Close Edit" : "Edit"}
                    </button>

                    <button
                      className={`btn ${question.isActive ? "admin-action-disable" : "admin-action-enable"}`}
                      type="button"
                      disabled={Boolean(actionLoadingId)}
                      onClick={() => handleToggle(question)}
                    >
                      {isActionLoading ? "Saving..." : question.isActive ? "Disable" : "Enable"}
                    </button>

                    <button
                      className="btn admin-action-delete"
                      type="button"
                      disabled={Boolean(actionLoadingId)}
                      onClick={() => handleDelete(question)}
                    >
                      {isActionLoading ? "Working..." : "Delete"}
                    </button>
                  </div>

                  {isEditing ? (
                    <EditQuestionForm
                      key={question._id}
                      question={question}
                      questions={questions}
                      categories={categories}
                      onCancel={() => setEditingQuestionId(null)}
                      onSaved={handleEditSaved}
                    />
                  ) : null}
                </div>
              );
            })}

            <div className="admin-pagination-wrap">
              <p className="muted admin-pagination-text">
                Page {currentPage} of {totalPages}
              </p>

              <div className="admin-pagination">
                <button
                  className="btn admin-pagination-button"
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                >
                  &lt;&lt;
                </button>

                <button
                  className="btn admin-pagination-button"
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                >
                  &lt;
                </button>

                <button
                  className="btn admin-pagination-button"
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                >
                  &gt;
                </button>

                <button
                  className="btn admin-pagination-button"
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                >
                  &gt;&gt;
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}