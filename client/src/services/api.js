const API_BASE = "/api";

const TOKEN_STORAGE_KEY = "vc_judge_token";
const JUDGE_STORAGE_KEY = "vc_judge_profile";

export const getStoredToken = () =>
  localStorage.getItem(TOKEN_STORAGE_KEY) || "";

export const getStoredJudge = () => {
  try {
    const raw = localStorage.getItem(JUDGE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const saveSession = (token, judge) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(JUDGE_STORAGE_KEY, JSON.stringify(judge));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(JUDGE_STORAGE_KEY);
};

async function request(path, options = {}, requiresAuth = false) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  if (requiresAuth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.details?.length
      ? `${data.error}: ${data.details.map((d) => `${d.field} (${d.message})`).join(", ")}`
      : data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export const api = {
  getHealth: () => request("/health"),

  createSubmission: (payload) =>
    request("/submissions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  loginJudge: (identifier, password) =>
    request("/evaluator/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),

  listSubmissions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        qs.set(key, String(val));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/submissions${suffix}`, { method: "GET" }, true);
  },

  scoreSubmission: (id, payload) =>
    request(
      `/submissions/${id}/score`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      true,
    ),

  updateSubmissionMeta: (id, payload) =>
    request(
      `/submissions/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      true,
    ),

  computeShortlist: () =>
    request("/submissions/shortlist/compute", { method: "POST" }, true),

  deleteSubmission: (id) =>
    request(`/submissions/${id}`, { method: "DELETE" }, true),

  downloadShortlistCsv: async () => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}/submissions/export.csv`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error(`CSV export failed (${res.status})`);
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pro-genesis-vibe-coding-shortlist-2027-01-15.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};
