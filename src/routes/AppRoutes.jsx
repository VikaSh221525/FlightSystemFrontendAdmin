import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import AirlinesPage from "../pages/AirlinesPage";
import UsersPage from "../pages/UsersPage";
import SchedulesPage from "../pages/SchedulesPage";
import BookingsPage from "../pages/BookingsPage";
import PaymentsPage from "../pages/PaymentsPage";
import DiscountsPage from "../pages/DiscountsPage";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Admin Routes */}
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/airlines" element={<AirlinesPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/schedules" element={<SchedulesPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/discounts" element={<DiscountsPage />} />
      </Route>

      {/* Fallback Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
