// Single place for the backend URL. Set VITE_API_URL_REMOTE in .env to override.
export const API_URL = (import.meta.env.VITE_API_URL_REMOTE || "http://localhost:8000").replace(/\/$/, "");

export const authHeaders = () => ({ Authorization: localStorage.getItem("token") || "" });
