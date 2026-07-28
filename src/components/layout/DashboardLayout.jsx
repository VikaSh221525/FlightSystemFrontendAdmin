import { useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useAuthStore } from "../../store/authStore";

const PAGE_TITLES = {
  "/":          "Dashboard",
  "/airlines":  "Airlines Management",
  "/users":     "User Management",
  "/schedules": "Schedules",
  "/bookings":  "Bookings",
  "/payments":  "Payments",
  "/discounts": "Discount Codes",
};

const DashboardLayout = () => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user?.role !== "ADMIN") {
      navigate("/login");
    }
  }, [isAuthenticated, user]);

  const title = PAGE_TITLES[pathname] || "Admin Panel";

  return (
    <div className="flex min-h-screen bg-base-200">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title={title} />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
