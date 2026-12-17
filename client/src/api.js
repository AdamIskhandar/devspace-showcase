import * as demo from "./demo.js";

// Kosong = API di domain yang sama (/api), sesuai bila Caddy hantar /api ke backend
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const DEMO = import.meta.env.VITE_DEMO === "true";

async function request(path, options = {}) {
  const res = await fetch(BASE + "/api" + path, options);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status === 413) throw new Error("Fail terlalu besar (maksimum 5 MB)");
  if (!res.ok) throw new Error(data.error || `Ralat ${res.status}`);
  return data;
}

const json = (method, body, token) => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: body ? JSON.stringify(body) : undefined,
});

const real = {
  getProjects: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return request("/projects" + (qs ? `?${qs}` : ""));
  },
  getMeta: () => request("/projects/meta"),
  getProject: (id) => request(`/projects/${id}`),
  getUser: (slug) => request(`/users/${slug}`),
  submitProject: (formData) => request("/projects", { method: "POST", body: formData }),
  like: (id, unlike = false) => request(`/projects/${id}/like`, json("POST", { unlike })),
  adminLogin: (password) => request("/admin/login", json("POST", { password })),
  adminList: (token, status) => request(`/admin/projects?status=${status}`, json("GET", null, token)),
  adminUpdate: (token, id, body) => request(`/admin/projects/${id}`, json("PATCH", body, token)),
  adminDelete: (token, id) => request(`/admin/projects/${id}`, json("DELETE", null, token)),
  sessionList: (token) => request("/admin/sessions", json("GET", null, token)),
  sessionCreate: (token, body) => request("/admin/sessions", json("POST", body, token)),
  sessionUpdate: (token, id, body) => request(`/admin/sessions/${id}`, json("PATCH", body, token)),
  sessionDelete: (token, id) => request(`/admin/sessions/${id}`, json("DELETE", null, token)),
};

export const api = DEMO ? demo.api : real;

// Like disimpan dalam localStorage: satu peranti, satu like
const LIKED_KEY = "devspace-liked";
export function getLiked() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || "[]"));
  } catch {
    return new Set();
  }
}
export function setLiked(id, on) {
  const liked = getLiked();
  on ? liked.add(id) : liked.delete(id);
  localStorage.setItem(LIKED_KEY, JSON.stringify([...liked]));
}
