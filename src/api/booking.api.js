import { bookingApi } from "./axios";

export const getAdminBookings   = (params) => bookingApi.get("/api/bookings/admin/all", { params }).then(r => r.data);
export const getBookingDashboard= ()       => bookingApi.get("/api/bookings/admin/dashboard").then(r => r.data);
