// HTTP client: attaches JWT, parses { success, data } envelope from backend.

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("comp5347.jwt") || localStorage.getItem("token");
}

function clearAuthStorage() {
  localStorage.removeItem("comp5347.jwt");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// Shared fetch wrapper; throws on network or API errors.
async function request(path, options = {}) {
  const token = getToken();
  const hasBody = options.body !== undefined && options.body !== null;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(hasBody ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch (err) {
    const networkError = new Error("Network error. Please check your connection and try again.");
    networkError.status = 0;
    networkError.payload = { cause: err?.message || "fetch_failed" };
    throw networkError;
  }

  const json = await res.json().catch(() => null);

  if (!json || json.success !== true) {
    if (res.status === 401) clearAuthStorage();
    const requestError = new Error(
      json?.error || (json ? `Request failed with status ${res.status}` : "Invalid server response format")
    );
    requestError.status = res.status;
    requestError.payload = json;
    throw requestError;
  }

  return json.data;
}

export const api = {
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  me: () => request("/auth/me"),

  listCategories: () => request("/quiz/categories"),

  getQuiz: ({ category, limit = 6 }) =>
    request(`/quiz?category=${encodeURIComponent(category)}&limit=${encodeURIComponent(limit)}`),

  submitQuiz: ({ category, answers }) =>
    request("/quiz/submit", {
      method: "POST",
      body: JSON.stringify({ category, answers })
    }),

  myAttempts: () => request("/quiz/attempts/me"),

  leaderboard: ({ limit = 50 } = {}) => request(`/quiz/leaderboard?limit=${encodeURIComponent(limit)}`),

  listQuestions: () => request("/admin/questions"),

  createQuestion: (body) =>
    request("/admin/questions", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  updateQuestion: (id, body) =>
    request(`/admin/questions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body)
    }),

  toggleQuestion: (id, isActive) =>
    request(`/admin/questions/${id}/toggle`, {
      method: "PATCH",
      body: JSON.stringify({ isActive })
    }),

  deleteQuestion: (id) =>
    request(`/admin/questions/${id}`, {
      method: "DELETE"
    }),

  bulkImportQuestions: (items) =>
    request("/admin/questions/bulk", {
      method: "POST",
      body: JSON.stringify({ items })
    })
};
