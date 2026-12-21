import axios from "axios";
import { API_URL } from "./config";

// Axios client for the newer endpoints: base URL + token header set once.
const api = axios.create({ baseURL: API_URL });
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = token;
  return cfg;
});

export const errMsg = (e, fallback = "Something went wrong") =>
  e?.response?.data?.message || e?.message || fallback;

export default api;
