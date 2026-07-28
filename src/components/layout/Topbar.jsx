import { LogOut, ChevronDown, Shield } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { logoutUser } from "../../api/auth.api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Topbar = ({ title }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await logoutUser(); } catch {}
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <header className="h-14 bg-base-100 border-b border-base-200 flex items-center justify-between px-6 sticky top-0 z-30">
      <h2 className="text-sm font-semibold text-base-content/70">{title}</h2>
      <div className="dropdown dropdown-end">
        <div tabIndex={0} role="button" className="flex items-center gap-2 cursor-pointer hover:bg-base-200 px-3 py-1.5 rounded-lg transition-colors">
          <div className="avatar placeholder">
            <div className="bg-primary text-primary-content rounded-full w-7">
              <span className="text-xs font-bold">
                {user?.email?.[0]?.toUpperCase() || "A"}
              </span>
            </div>
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-semibold text-base-content leading-none">
              {user?.name || "Admin"}
            </p>
            <p className="text-xs text-base-content/40 mt-0.5 flex items-center gap-1">
              <Shield size={10} /> Administrator
            </p>
          </div>
          <ChevronDown size={14} className="text-base-content/40" />
        </div>
        <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-50 w-48 p-2 shadow-lg border border-base-200 mt-1">
          <li className="menu-title text-xs px-3 pb-1">{user?.email}</li>
          <div className="divider my-0.5" />
          <li>
            <button onClick={handleLogout} className="text-error gap-2">
              <LogOut size={14} /> Sign out
            </button>
          </li>
        </ul>
      </div>
    </header>
  );
};

export default Topbar;
