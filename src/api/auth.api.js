import { authApi } from "./axios";

export const loginUser  = (d) => authApi.post("/api/auth/login", d).then(r => r.data);
export const logoutUser = ()  => authApi.post("/api/auth/logout").then(r => r.data);
export const getMe      = ()  => authApi.get("/api/auth/me").then(r => r.data);

// Admin — users
export const getAdminUsers    = (params) => authApi.get("/api/auth/admin/users", { params }).then(r => r.data);
export const getUserById      = (id)     => authApi.get(`/api/auth/admin/users/${id}`).then(r => r.data);
export const updateUserStatus = (id, status) =>
  authApi.patch(`/api/auth/admin/users/${id}/status`, { status }).then(r => r.data);
export const getAuthDashboard = () => authApi.get("/api/auth/admin/dashboard").then(r => r.data);
