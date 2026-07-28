import { useQuery } from "@tanstack/react-query";
import { Users, Building2, Plane, IndianRupee, Ticket, CreditCard } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { getFlightDashboard } from "../api/flight.api";
import { getAuthDashboard } from "../api/auth.api";
import { getBookingDashboard } from "../api/booking.api";
import { getPaymentDashboard } from "../api/payment.api";
import StatCard from "../components/ui/StatCard";
import { formatRupees, formatNumber } from "../utils/format";

const STATUS_COLORS = {
  APPROVED: "#22c55e", PENDING: "#f59e0b", SUSPENDED: "#ef4444",
  CONFIRMED: "#22c55e", CANCELLED: "#ef4444", EXPIRED: "#94a3b8", PENDING_B: "#f59e0b",
  COMPLETE: "#22c55e", FAILED: "#ef4444", REFUNDED: "#3b82f6",
  ACTIVE: "#22c55e", BANNED: "#ef4444",
};

const RADIAN = Math.PI / 180;
const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value, name }) => {
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  if (value === 0) return null;
  return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>{value}</text>;
};

const DashboardPage = () => {
  const { data: flightData } = useQuery({ queryKey: ["flight-dashboard"], queryFn: getFlightDashboard });
  const { data: authData }   = useQuery({ queryKey: ["auth-dashboard"],   queryFn: getAuthDashboard });
  const { data: bookData }   = useQuery({ queryKey: ["booking-dashboard"],queryFn: getBookingDashboard });
  const { data: payData }    = useQuery({ queryKey: ["payment-dashboard"],queryFn: getPaymentDashboard });

  const fd = flightData?.data || {};
  const ad = authData?.data   || {};
  const bd = bookData?.data   || {};
  const pd = payData?.data    || {};

  const totalUsers    = ad.totalUsers || 0;
  const newToday      = ad.newUsersToday || 0;
  const pendingCount  = (fd.airlines || []).find(a => a.status === "PENDING")?.count || 0;
  const approvedCount = (fd.airlines || []).find(a => a.status === "APPROVED")?.count || 0;
  const totalRevenue  = pd.totalCollected || 0;
  const totalBookings = bd.totalBookings || 0;
  const todayBookings = bd.todayBookings || 0;

  // Airline status pie
  const airlinePie = (fd.airlines || []).map(a => ({
    name: a.status, value: Number(a.count),
    color: STATUS_COLORS[a.status] || "#94a3b8",
  }));

  // Booking status pie
  const bookingPie = (bd.byStatus || []).map(s => ({
    name: s.status, value: Number(s.count),
    color: STATUS_COLORS[s.status] || STATUS_COLORS[s.status + "_B"] || "#94a3b8",
  }));

  // Schedule status bar
  const scheduleBar = (fd.schedules || []).map(s => ({
    name: s.status, count: Number(s.count),
    fill: STATUS_COLORS[s.status] || "#94a3b8",
  }));

  // User role bar
  const userRoleBar = (ad.byRole || []).map(r => ({
    name: r.role === "AIRLINE_AUTHORITY" ? "Airline" : r.role,
    count: Number(r.count),
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="Total Users"      value={formatNumber(totalUsers)}    sub={`+${newToday} today`} />
        <StatCard icon={Building2}   label="Airlines"         value={formatNumber(approvedCount)} sub={`${pendingCount} pending approval`} accent="text-success" />
        <StatCard icon={Ticket}      label="Total Bookings"   value={formatNumber(totalBookings)} sub={`${todayBookings} today`} accent="text-info" />
        <StatCard icon={IndianRupee} label="Revenue Collected" value={formatRupees(totalRevenue)} sub="Confirmed payments" accent="text-success" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Airline status */}
        <div className="card bg-base-100 border border-base-200 card-shadow">
          <div className="card-body p-5">
            <h3 className="text-sm font-semibold text-base-content mb-4">Airlines by Status</h3>
            {airlinePie.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={airlinePie} dataKey="value" cx="50%" cy="50%" outerRadius={70} labelLine={false} label={renderLabel}>
                      {airlinePie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  {airlinePie.map(e => (
                    <div key={e.name} className="flex items-center gap-1.5 text-xs text-base-content/60">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: e.color }} />
                      {e.name} ({e.value})
                    </div>
                  ))}
                </div>
              </>
            ) : <p className="text-xs text-base-content/40 text-center py-10">No airline data</p>}
          </div>
        </div>

        {/* Booking status */}
        <div className="card bg-base-100 border border-base-200 card-shadow">
          <div className="card-body p-5">
            <h3 className="text-sm font-semibold text-base-content mb-4">Bookings by Status</h3>
            {bookingPie.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={bookingPie} dataKey="value" cx="50%" cy="50%" outerRadius={70} labelLine={false} label={renderLabel}>
                      {bookingPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  {bookingPie.map(e => (
                    <div key={e.name} className="flex items-center gap-1.5 text-xs text-base-content/60">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: e.color }} />
                      {e.name} ({e.value})
                    </div>
                  ))}
                </div>
              </>
            ) : <p className="text-xs text-base-content/40 text-center py-10">No booking data</p>}
          </div>
        </div>

        {/* User roles */}
        <div className="card bg-base-100 border border-base-200 card-shadow">
          <div className="card-body p-5">
            <h3 className="text-sm font-semibold text-base-content mb-4">Users by Role</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={userRoleBar} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--b3,#e5e7eb))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "oklch(var(--bc,#374151))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="oklch(var(--p,#3b82f6))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Schedules bar */}
        <div className="card bg-base-100 border border-base-200 card-shadow">
          <div className="card-body p-5">
            <h3 className="text-sm font-semibold text-base-content mb-4">Schedules by Status</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={scheduleBar} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {scheduleBar.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment summary */}
        <div className="card bg-base-100 border border-base-200 card-shadow">
          <div className="card-body p-5 gap-4">
            <h3 className="text-sm font-semibold text-base-content">Payment Summary</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Collected",  value: formatRupees(pd.totalCollected),  cls: "text-success" },
                { label: "Refunded",   value: formatRupees(pd.totalRefunded),   cls: "text-info" },
                { label: "Today",      value: formatRupees(pd.todayCollected),  cls: "text-primary" },
                { label: "Refund Count",value: formatNumber(pd.refundCount),    cls: "text-warning" },
              ].map(({ label, value, cls }) => (
                <div key={label} className="bg-base-200 rounded-xl p-4">
                  <p className="text-xs text-base-content/50 mb-1">{label}</p>
                  <p className={`text-lg font-bold ${cls}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
