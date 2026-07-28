import { flightApi } from "./axios";

// Airlines
export const getAdminAirlines     = (params) => flightApi.get("/api/admin/airlines", { params }).then(r => r.data);
export const updateAirlineStatus  = (id, status) =>
  flightApi.patch(`/api/admin/airlines/${id}/status`, { status }).then(r => r.data);

// Schedules
export const getAdminSchedules    = (params) => flightApi.get("/api/admin/schedules", { params }).then(r => r.data);
export const adminUpdateSchedule  = (id, status) =>
  flightApi.patch(`/api/admin/schedules/${id}/status`, { status }).then(r => r.data);

// Discounts
export const getAdminDiscounts    = () => flightApi.get("/api/admin/discounts").then(r => r.data);
export const createAdminDiscount  = (d) => flightApi.post("/api/admin/discounts", d).then(r => r.data);

// Dashboard
export const getFlightDashboard   = () => flightApi.get("/api/admin/dashboard").then(r => r.data);

// Airports (for schedule filter labels)
export const getAllAirports        = () => flightApi.get("/api/airport").then(r => r.data);
