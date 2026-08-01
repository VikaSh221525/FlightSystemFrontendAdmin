import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Eye, Ticket, Calendar, Users, DollarSign, X } from "lucide-react";
import { getAdminBookings } from "../api/booking.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import { formatDate, formatRupees } from "../utils/format";

const STATUS_FILTERS = ["ALL", "PENDING", "CONFIRMED", "CANCELLED", "EXPIRED"];

const BookingsPage = () => {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const params = {
    page,
    limit: 20,
    ...(filter !== "ALL" && { status: filter }),
    ...(search.trim() && { search: search.trim() }),
  };

  const { data, isLoading } = useQuery({
    queryKey: ["admin-bookings", params],
    queryFn: () => getAdminBookings(params),
    keepPreviousData: true,
  });

  const bookings = data?.data || [];

  const columns = [
    {
      key: "pnr",
      header: "Booking Reference",
      render: (r) => (
        <div>
          <span className="font-mono font-bold text-sm text-primary">{r.bookingPnr || r.pnr || r.bookingId?.slice(0, 8)}</span>
          <p className="text-xs text-base-content/40">{formatDate(r.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "user",
      header: "User ID",
      render: (r) => (
        <span className="font-mono text-xs text-base-content/70">{r.userId?.slice(0, 16)}…</span>
      ),
    },
    {
      key: "schedule",
      header: "Schedule ID",
      render: (r) => (
        <span className="font-mono text-xs text-base-content/50">{r.scheduleId?.slice(0, 16)}…</span>
      ),
    },
    {
      key: "seats",
      header: "Seat Class",
      render: (r) => (
        <span className={`badge badge-sm ${r.seatClass === "BUSINESS" ? "badge-secondary" : "badge-outline"}`}>
          {r.seatClass} ({r.totalSeats || r.passengersCount || 1} seat)
        </span>
      ),
    },
    {
      key: "amount",
      header: "Total Amount",
      render: (r) => (
        <span className="font-bold text-sm text-base-content">{formatRupees(r.totalPrice || r.totalAmount)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "actions",
      header: "Details",
      render: (r) => (
        <button
          onClick={() => setSelectedBooking(r)}
          className="btn btn-xs btn-ghost btn-square text-base-content/60 hover:text-base-content"
          title="View Details"
        >
          <Eye size={14} />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Bookings Management"
        subtitle="View and inspect all flight bookings across the entire platform"
      />

      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center gap-3 p-4 border-b border-base-200">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input
                type="text"
                placeholder="Search by PNR or Booking ID..."
                className="input input-bordered input-sm w-full pl-8 h-8"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="flex gap-1 flex-wrap">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setFilter(s);
                    setPage(1);
                  }}
                  className={`btn btn-xs ${filter === s ? "btn-primary" : "btn-ghost text-base-content/50"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="p-1">
            <DataTable
              columns={columns}
              data={bookings}
              loading={isLoading}
              emptyMessage="No bookings match your criteria"
            />
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
            <span className="text-xs text-base-content/40">Page {page}</span>
            <div className="flex gap-2">
              <button
                className="btn btn-xs btn-ghost"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <button
                className="btn btn-xs btn-ghost"
                disabled={bookings.length < 20}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="modal modal-open">
          <div className="modal-box max-w-lg p-6">
            <div className="flex items-center justify-between pb-3 border-b border-base-200 mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="text-primary" size={20} />
                <h3 className="font-bold text-base">Booking Details</h3>
              </div>
              <button
                className="btn btn-sm btn-circle btn-ghost"
                onClick={() => setSelectedBooking(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center bg-base-200 p-3 rounded-xl">
                <div>
                  <p className="text-xs text-base-content/40 uppercase">PNR Code</p>
                  <p className="font-mono font-bold text-base text-primary">
                    {selectedBooking.bookingPnr || selectedBooking.pnr || "N/A"}
                  </p>
                </div>
                <StatusBadge status={selectedBooking.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-base-content/40">Booking ID</p>
                  <p className="font-mono text-base-content/80 break-all">{selectedBooking.bookingId}</p>
                </div>
                <div>
                  <p className="text-base-content/40">User ID</p>
                  <p className="font-mono text-base-content/80 break-all">{selectedBooking.userId}</p>
                </div>
                <div>
                  <p className="text-base-content/40">Class & Seats</p>
                  <p className="font-semibold text-base-content">{selectedBooking.seatClass} ({selectedBooking.totalSeats || 1})</p>
                </div>
                <div>
                  <p className="text-base-content/40">Total Amount</p>
                  <p className="font-bold text-success text-sm">{formatRupees(selectedBooking.totalPrice || selectedBooking.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-base-content/40">Created At</p>
                  <p className="text-base-content">{formatDate(selectedBooking.createdAt)}</p>
                </div>
                <div>
                  <p className="text-base-content/40">Hold Expires At</p>
                  <p className="text-base-content">{selectedBooking.expiresAt ? formatDate(selectedBooking.expiresAt) : "N/A"}</p>
                </div>
              </div>
            </div>

            <div className="modal-action mt-6 pt-3 border-t border-base-200">
              <button className="btn btn-sm btn-neutral" onClick={() => setSelectedBooking(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsPage;
