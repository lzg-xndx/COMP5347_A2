// Admin: create single question or bulk JSON import.
import React, { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../../api/api.js";
import { useAuth } from "../../state/authContext.jsx";

const NEW_CATEGORY_VALUE = "__new_category__";

const addQuestionSchema = z.object({
  text: z.string().trim().min(5, "Question must be at least 5 characters").max(500),
  option0: z.string().trim().min(1, "Option A is required").max(200),
  option1: z.string().trim().min(1, "Option B is required").max(200),
  option2: z.string().trim().min(1, "Option C is required").max(200),
  option3: z.string().trim().min(1, "Option D is required").max(200),
  correctOptionIndex: z.coerce.number().int().min(0).max(3),
  category: z.string().trim().min(1, "Category is required").max(64),
  isActive: z.boolean().optional()
});

const bulkQuestionSchema = z.array(
  z.object({
    text: z.string().trim().min(5).max(500),
    options: z.array(z.string().trim().min(1).max(200)).length(4),
    correctOptionIndex: z.number().int().min(0).max(3),
    category: z.string().trim().min(1).max(64),
    isActive: z.boolean().optional()
  })
);

const defaultValues = {
  text: "",
  option0: "",
  option1: "",
  option2: "",
  option3: "",
  correctOptionIndex: 0,
  category: "",
  isActive: true
};

function makeQuestionKey(question) {
  return `${question.text.trim().toLowerCase()}__${question.category.trim().toLowerCase()}`;
}

function duplicateText(question) {
  return `"${question.text}" (${question.category})`;
}

function formatCount(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default function AddQuestion() {
  const { isAuthed, authLoading, user } = useAuth();

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);

  const [bulkText, setBulkText] = useState("");
  const [bulkMessage, setBulkMessage] = useState("");
  const [bulkError, setBulkError] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);

  const [existingQuestions, setExistingQuestions] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(addQuestionSchema),
    defaultValues
  });

  const categoryValue = watch("category");
  const categoryRegister = register("category");

  useEffect(() => {
    document.body.classList.add("y2k-theme");

    return () => {
      document.body.classList.remove("y2k-theme");
    };
  }, []);

  useEffect(() => {
    async function loadExistingQuestions() {
      if (!isAuthed || user?.role !== "admin") return;

      try {
        const data = await api.listQuestions();
        setExistingQuestions(data);
      } catch {
        setExistingQuestions([]);
      }
    }

    loadExistingQuestions();
  }, [isAuthed, user?.role]);

  useEffect(() => {
    if (!createSuccess) return;

    const timer = window.setTimeout(() => {
      setCreateSuccess(false);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [createSuccess]);

  const categoryOptions = useMemo(() => {
    const values = [
      ...existingQuestions.map((question) => question.category),
      ...customCategories
    ]
      .filter(Boolean)
      .map((category) => category.trim())
      .filter(Boolean);

    return Array.from(new Set(values)).sort();
  }, [existingQuestions, customCategories]);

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

  const clearCreateFeedback = () => {
    if (message) setMessage("");
    if (error) setError("");
    if (createSuccess) setCreateSuccess(false);
  };

  const clearBulkFeedback = () => {
    if (bulkMessage) setBulkMessage("");
    if (bulkError) setBulkError("");
  };

  const handleCategoryChange = (event) => {
    clearCreateFeedback();

    const selected = event.target.value;

    if (selected === NEW_CATEGORY_VALUE) {
      const newCategory = window.prompt("Enter new category name:");

      if (!newCategory || !newCategory.trim()) {
        setValue("category", categoryValue || "");
        return;
      }

      const cleaned = newCategory.trim();
      const confirmed = window.confirm(`Create and use new category "${cleaned}"?`);

      if (!confirmed) {
        setValue("category", categoryValue || "");
        return;
      }

      setCustomCategories((current) => {
        if (current.some((category) => category.toLowerCase() === cleaned.toLowerCase())) {
          return current;
        }

        return [...current, cleaned];
      });

      setValue("category", cleaned, { shouldValidate: true, shouldDirty: true });
      return;
    }

    categoryRegister.onChange(event);
  };

  const refreshExistingQuestions = async () => {
    const data = await api.listQuestions();
    setExistingQuestions(data);
    return data;
  };

  const onSubmit = async (values) => {
    setMessage("");
    setError("");

    const payload = {
      text: values.text,
      options: [values.option0, values.option1, values.option2, values.option3],
      correctOptionIndex: Number(values.correctOptionIndex),
      category: values.category,
      isActive: values.isActive ?? false
    };

    try {
      const latestQuestions = await refreshExistingQuestions();
      const duplicate = latestQuestions.some((question) => {
        return makeQuestionKey(question) === makeQuestionKey(payload);
      });

      if (duplicate) {
        const duplicateMessage =
          "Duplicate question found. This question already exists in the same category. Please modify the question text or category before creating it.";

        window.alert(duplicateMessage);
        setError(duplicateMessage);
        setCreateSuccess(false);
        return;
      }

      await api.createQuestion(payload);

      setCreateSuccess(true);
      setMessage("Question created successfully. It is now available in the question list.");
      reset(defaultValues);
      await refreshExistingQuestions();
    } catch (e) {
      if (e?.status === 409) {
        const duplicateMessage =
          "Duplicate question found. This question already exists in the same category. Please modify the question text or category before creating it.";

        window.alert(duplicateMessage);
        setError(duplicateMessage);
      } else {
        setError(e.message || "Failed to create question. Please check the question details and try again.");
      }

      setCreateSuccess(false);
    }
  };

  const handleBulkImport = async () => {
    setBulkMessage("");
    setBulkError("");

    let parsed;

    try {
      parsed = JSON.parse(bulkText);
    } catch {
      setBulkError("Invalid JSON format. Please check the brackets, quotes, and commas.");
      return;
    }

    const items = Array.isArray(parsed) ? parsed : parsed.items;

    if (!Array.isArray(items)) {
      setBulkError("JSON must be an array, or an object with an items array.");
      return;
    }

    const checked = bulkQuestionSchema.safeParse(items);

    if (!checked.success) {
      setBulkError(
        checked.error.issues[0]?.message ||
          "Invalid question data. Each item must include text, four options, correctOptionIndex, category, and optional isActive."
      );
      return;
    }

    setBulkLoading(true);

    try {
      const latestQuestions = await refreshExistingQuestions();
      const existingKeys = new Set(latestQuestions.map((question) => makeQuestionKey(question)));
      const seenImportKeys = new Set();

      const uniqueItems = [];
      const duplicateItems = [];

      for (const item of checked.data) {
        const key = makeQuestionKey(item);

        if (existingKeys.has(key)) {
          duplicateItems.push({
            ...item,
            duplicateReason: "Already exists in the database"
          });
          continue;
        }

        if (seenImportKeys.has(key)) {
          duplicateItems.push({
            ...item,
            duplicateReason: "Repeated inside the imported JSON"
          });
          continue;
        }

        seenImportKeys.add(key);
        uniqueItems.push(item);
      }

      if (duplicateItems.length > 0) {
        const duplicateList = duplicateItems
          .map((item, index) => `${index + 1}. ${duplicateText(item)} - ${item.duplicateReason}`)
          .join("\n");

        const confirmed = window.confirm(
          `Duplicate questions found:\n\n${duplicateList}\n\nClick OK to import only the non-duplicate questions, or Cancel to modify the JSON.`
        );

        if (!confirmed) {
          setBulkError("Bulk import cancelled. Please modify the duplicate questions and try again.");
          return;
        }
      }

      if (uniqueItems.length === 0) {
        const skippedText = formatCount(duplicateItems.length, "duplicate", "duplicates");
        const resultMessage = `Imported 0 questions. Skipped ${skippedText}.`;

        setBulkMessage(resultMessage);
        return;
      }

      const data = await api.bulkImportQuestions(uniqueItems);
      const backendDuplicates = Array.isArray(data.duplicates) ? data.duplicates : [];
      const backendSkipped = data.skipped || 0;
      const totalSkipped = duplicateItems.length + backendSkipped;

      if (backendDuplicates.length > 0) {
        const backendDuplicateList = backendDuplicates
          .map((item, index) => `${index + 1}. "${item.text}" (${item.category})`)
          .join("\n");

        window.alert(`Some duplicates were also skipped by the server:\n\n${backendDuplicateList}`);
      }

      const insertedText = formatCount(data.inserted, "question", "questions");
      const skippedText = formatCount(totalSkipped, "duplicate", "duplicates");
      const resultMessage = `Imported ${insertedText}. Skipped ${skippedText}.`;

      setBulkMessage(resultMessage);
      setBulkText("");
      await refreshExistingQuestions();
    } catch (e) {
      setBulkError(e.message || "Bulk import failed. Please check the JSON data and try again.");
    } finally {
      setBulkLoading(false);
    }
  };

  const exampleJson = `[
  {
    "text": "What is 2 + 2?",
    "options": ["1", "2", "3", "4"],
    "correctOptionIndex": 3,
    "category": "Math",
    "isActive": true
  },
  {
    "text": "Which planet is known as the Red Planet?",
    "options": ["Venus", "Mars", "Mercury", "Neptune"],
    "correctOptionIndex": 1,
    "category": "Science",
    "isActive": true
  }
]`;

  return (
    <div>
      <h2>Add Question</h2>
      <p className="muted">
        Create a new quiz question manually, or import multiple questions using JSON.
      </p>

      <div className="card">
        <div className="window-header">Create Question</div>

        {message ? <p className="muted">✓ {message}</p> : null}
        {error ? <p className="error">⚠ {error}</p> : null}

        <form
          onSubmit={handleSubmit(onSubmit)}
          onFocus={clearCreateFeedback}
          onChange={clearCreateFeedback}
        >
          <div>
            <label className="muted">Question Text</label>
            <textarea
              className="input"
              rows={3}
              placeholder="Enter question text"
              disabled={isSubmitting}
              {...register("text")}
            />
            {errors.text ? <p className="error">{errors.text.message}</p> : null}
          </div>

          <div>
            <label className="muted">Option A</label>
            <input
              className="input"
              placeholder="Enter option A"
              disabled={isSubmitting}
              {...register("option0")}
            />
            {errors.option0 ? <p className="error">{errors.option0.message}</p> : null}
          </div>

          <div>
            <label className="muted">Option B</label>
            <input
              className="input"
              placeholder="Enter option B"
              disabled={isSubmitting}
              {...register("option1")}
            />
            {errors.option1 ? <p className="error">{errors.option1.message}</p> : null}
          </div>

          <div>
            <label className="muted">Option C</label>
            <input
              className="input"
              placeholder="Enter option C"
              disabled={isSubmitting}
              {...register("option2")}
            />
            {errors.option2 ? <p className="error">{errors.option2.message}</p> : null}
          </div>

          <div>
            <label className="muted">Option D</label>
            <input
              className="input"
              placeholder="Enter option D"
              disabled={isSubmitting}
              {...register("option3")}
            />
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

          <button
            className={`btn btnPrimary ${createSuccess ? "admin-create-success" : ""}`}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating..." : createSuccess ? "Created ✓" : "Create"}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="window-header">Bulk Import Questions</div>

        <p className="muted">
          Paste a JSON array of questions. Each question must include text, four options,
          correctOptionIndex, category, and optional isActive.
        </p>

        {bulkMessage ? <p className="muted">✓ {bulkMessage}</p> : null}
        {bulkError ? <p className="error">⚠ {bulkError}</p> : null}

        <textarea
          className="input"
          rows={10}
          value={bulkText}
          onFocus={clearBulkFeedback}
          onChange={(e) => {
            clearBulkFeedback();
            setBulkText(e.target.value);
          }}
          placeholder={exampleJson}
          disabled={bulkLoading}
        />

        <button
          className="btn btnPrimary"
          type="button"
          onClick={handleBulkImport}
          disabled={bulkLoading || !bulkText.trim()}
        >
          {bulkLoading ? "Importing..." : "Import JSON"}
        </button>

        <button
          className="btn"
          type="button"
          onClick={() => {
            setBulkText(exampleJson);
            setBulkMessage("");
            setBulkError("");
          }}
          disabled={bulkLoading}
        >
          Load Example
        </button>

        <button
          className="btn"
          type="button"
          onClick={() => {
            setBulkText("");
            setBulkMessage("");
            setBulkError("");
          }}
          disabled={bulkLoading || !bulkText.trim()}
        >
          Clear
        </button>
      </div>
    </div>
  );
}