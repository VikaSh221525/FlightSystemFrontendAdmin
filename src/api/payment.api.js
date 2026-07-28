import { paymentApi } from "./axios";

export const getAdminPayments    = (params) => paymentApi.get("/api/payments/admin/all", { params }).then(r => r.data);
export const getPaymentDashboard = ()       => paymentApi.get("/api/payments/admin/dashboard").then(r => r.data);
