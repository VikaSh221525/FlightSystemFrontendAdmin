import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Building2, Users, CalendarDays,
  BookOpen, CreditCard, Tag, Plane,
} from "lucide-react";

const NAV = [
  { to: "/",          icon: LayoutDashboard, label: "Dashboard" },
  { to: "/airlines",  icon: Building2,       label: "Airlines" },
  { to: "/users",     icon: Users,           label: "Users" },
  { to: "/schedules", icon: CalendarDays,    label: "Schedules" },
  { to: "/bookings",  icon: BookOpen,        label: "Bookings" },
  { to: "/payments",  icon: CreditCard,      label: "Payments" },
  { to: "/discounts", icon: Tag,             label: "Discounts" },
];

const Sidebar = () => (
  <aside className="w-60 shrink-0 h-screen sticky top-0 bg-base-100 border-r border-base-200 flex flex-col">
    {/* Brand */}
    <div className="flex items-center gap-2.5 px-5 py-5 border-b border-base-200">
      <div className="bg-primary text-primary-content w-8 h-8 rounded-lg flex items-center justify-center">
        <Plane size={16} />
      </div>
      <div>
        <p className="font-bold text-sm text-base-content leading-none">BharatAero</p>
        <p className="text-xs text-base-content/40 mt-0.5">Admin Panel</p>
      </div>
    </div>

    {/* Nav */}
    <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 overflow-y-auto">
      <p className="text-xs font-semibold text-base-content/30 uppercase tracking-widest px-3 mb-2">
        Management
      </p>
      {NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? "sidebar-link-active"
                : "text-base-content/60 hover:text-base-content hover:bg-base-200"
            }`
          }
        >
          <Icon size={16} />
          {label}
        </NavLink>
      ))}
    </nav>

    {/* Footer */}
    <div className="px-5 py-4 border-t border-base-200">
      <p className="text-xs text-base-content/30">v1.0.0 · Admin</p>
    </div>
  </aside>
);

export default Sidebar;
