import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : "/api";

const API = axios.create({ baseURL: BASE_URL });

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Auth
export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);
export const getMe = () => API.get("/auth/me");
export const uploadProfileImage = (formData) =>
  API.put("/auth/profile/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Items
export const getItems = (params) => API.get("/items", { params });
export const getItemById = (id) => API.get(`/items/${id}`);
export const createItem = (formData) =>
  API.post("/items", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateItem = (id, formData) =>
  API.put(`/items/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteItem = (id) => API.delete(`/items/${id}`);
export const getMyMatches = () => API.get("/items/my-matches");
export const requestClaim = (id) => API.put(`/items/matches/${id}/claim`);

// Admin
export const getAdminMatches = () => API.get("/admin/matches");
export const approveMatch = (id, notes) =>
  API.put(`/admin/matches/${id}/approve`, { notes });
export const rejectMatch = (id, notes) =>
  API.put(`/admin/matches/${id}/reject`, { notes });
export const getAdminStats = () => API.get("/admin/stats");

// Image Search (no auth required)
export const searchByImage = (formData) =>
  API.post("/search/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
