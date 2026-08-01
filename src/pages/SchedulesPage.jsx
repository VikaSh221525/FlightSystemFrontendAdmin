import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, Calendar, CheckCircle2, AlertTriangle, XCircle, RotateCcw } from "lucide-react";
import { getAdminSchedules, adminUpdateSchedule } from "../api/flight.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import { formatDate, formatRupees } from "../utils/format";
import toast from "react-hot-toast";

const STATUS_FILTERS = ["ALL", "ONTIME", "DELAYED", "CANCELLED", "COMPLETED"];

const SchedulesPage = () => {
  const [filter, setFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const params = {
    page,
    limit: 20,
    ...(filter !== "ALL" && { status: filter }),
  };

  const { data, isLoading } = useQuery({
    queryKey: ["admin-schedules", params],
    queryFn: () => getAdminSchedules(params),
    keepPreviousData: true,
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }) => adminUpdateSchedule(id, status),
    onSuccess: (_, vars) => {
      toast.success(`Schedule status updated to ${vars.status}`);
      qc.invalidateQueries({ queryKey: ["admin-schedules"] });
      qc.invalidateQueries({ queryKey: ["flight-dashboard"] });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Status update failed"),
  });

  const schedules = data?.data || [];

  const columns = [
    {
      key: "flightNumber",
      header: "Flight / Airline",
      render: (r) => (
        <div>
          <p className="font-semibold text-sm text-base-content flex items-center gap-1.5">
            {r.flightNumber || r.flight?.flightNumber || "Flight"}
          </p>
          <p className="text-xs text-base-content/40">{r.airlineName || r.airline?.name || "Airline"}</p>
        </div>
      ),
    },
    {
      key: "route",
      header: "Route",
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="badge badge-sm badge-neutral font-mono">{r.originCode || r.originAirport}</span>
          <span className="text-xs text-base-content/30">→</span>
          <span className="badge badge-sm badge-neutral font-mono">{r.destinationCode || r.destinationAirport}</span>
        </div>
      ),
    },
    {
      key: "times",
      header: "Departure / Arrival",
      render: (r) => (
        <div className="text-xs">
          <p className="font-medium text-base-content">{formatDate(r.departureTime)}</p>
          <p className="text-base-content/40">Arr: {formatDate(r.arrivalTime)}</p>
        </div>
      ),
    },
    {
      key: "seats",
      header: "Available Seats",
      render: (r) => (
        <div className="text-xs space-y-0.5">
          <p className="text-base-content/70">Eco: <span className="font-semibold">{r.availableEconomySeats}</span></p>
          <p className="text-base-content/70">Biz: <span className="font-semibold">{r.availableBusinessSeats}</span></p>
        </div>
      ),
    },
    {
      key: "fares",
      header: "Base Fares",
      render: (r) => (
        <div className="text-xs space-y-0.5">
          <p className="text-base-content/70">Eco: <span className="font-semibold text-success">{formatRupees(r.baseEconomyFare)}</span></p>
          <p className="text-base-content/70">Biz: <span className="font-semibold text-primary">{formatRupees(r.baseBusinessFare)}</span></p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "actions",
      header: "Status Override",
      render: (r) => (
        <div className="dropdown dropdown-left dropdown-end">
          <div tabIndex={0} role="button" className="btn btn-xs btn-ghost btn-outline border-base-300">
            Change Status
          </div>
          <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-[50] w-40 p-1 shadow-lg border border-base-200 text-xs">
            <li>
              <button
                onClick={() => mutation.mutate({ id: r.scheduleId, status: "ONTIME" })}
                className="text-success gap-2"
                disabled={r.status === "ONTIME"}
              >
                <CheckCircle2 size={12} /> On-Time
              </button>
            </li>
            <li>
              <button
                onClick={() => mutation.mutate({ id: r.scheduleId, status: "DELAYED" })}
                className="text-warning gap-2"
                disabled={r.status === "DELAYED"}
              >
                <AlertTriangle size={12} /> Delayed
              </button>
            </li>
            <li>
              <button
                onClick={() => mutation.mutate({ id: r.scheduleId, status: "CANCELLED" })}
                className="text-error gap-2"
                disabled={r.status === "CANCELLED"}
              >
                <XCircle size={12} /> Cancel
              </button>
            </li>
            <li>
              <button
                onClick={() => mutation.mutate({ id: r.scheduleId, status: "COMPLETED" })}
                className="text-base-content/60 gap-2"
                disabled={r.status === "COMPLETED"}
              >
                <RotateCcw size={12} /> Completed
              </button>
            </li>
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Schedules Management"
        subtitle="Monitor all flight schedules across airlines and override flight operational statuses"
      />

      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          {/* Status filter bar */}
          <div className="flex items-center gap-1 p-3 border-b border-base-200 flex-wrap">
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
            <span className="ml-auto text-xs text-base-content/40">{schedules.length} schedules shown</span>
          </div>

          <div className="p-1">
            <DataTable
              columns={columns}
              data={schedules}
              loading={isLoading}
              emptyMessage={`No ${filter === "ALL" ? "" : filter.toLowerCase()} schedules found`}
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
                disabled={schedules.length < 20}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchedulesPage;
