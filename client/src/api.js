import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TOKEN_KEY = "tenantos_token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function api(company) {
  const token = getAuthToken();
  const headers = { "x-tenant-id": company };
  if (token) headers.Authorization = `Bearer ${token}`;
  return axios.create({ baseURL: API_URL, headers });
}

export function errorMessage(err) {
  if (!err.response) return "Can't reach the server. Is the backend running?";
  const status = err.response.status;
  const data = err.response.data;
  const text = data?.message || data?.error || "";
  if (status === 401) return "You need to sign in first.";
  if (status === 402) return "Your plan does not include this. Upgrade to continue.";
  if (status === 403) return text || "You don't have permission to do this.";
  if (text.includes("E11000")) return "That already exists. Try a different name.";
  return text || "Something went wrong.";
}
