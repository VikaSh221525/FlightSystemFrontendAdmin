import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, XCircle, Clock, RefreshCw } from "lucide-react";
import { getAdminAirlines, updateAirlineStatus } from "../api/flight.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import { formatDate } from "../utils/format";
import toast from "react-hot-toast";

const FILTERS = ["ALL", "PENDING", "APPROVED", "SUSPENDED"];

const AirlinesPage = () => {
  const [filter, setFilter] = useState("ALL");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-airlines", filter],
    queryFn: () => getAdminAirlines(filter !== "ALL" ? { status: filter } : {}),
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }) => updateAirlineStatus(id, status),
    onSuccess: (_, vars) => {
      toast.success(`Airline ${vars.status === "APPROVED" ? "approved" : vars.status === "SUSPENDED" ? "suspended" : "updated"}`);
      qc.invalidateQueries({ queryKey: ["admin-airlines"] });
      qc.invalidateQueries({ queryKey: ["flight-dashboard"] });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Action failed"),
  });

  const airlines = data?.data || [];

  const columns = [
    { key: "name",     header: "Airline Name",
      render: (r) => (
        <div>
          <p className="font-semibold text-sm text-base-content">{r.name}</p>
          <p className="text-xs text-base-content/40">{r.airlineId}</p>
        </div>
      ),
    },
    { key: "iataCode", header: "IATA",
      render: (r) => <span className="badge badge-outline font-mono text-xs">{r.iataCode}</span>,
    },
    { key: "ownerId",  header: "Owner ID",
      render: (r) => <span className="text-xs text-base-content/50 font-mono">{r.ownerId?.slice(0, 16)}…</span>,
    },
    { key: "status",   header: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    { key: "createdAt", header: "Registered",
      render: (r) => <span className="text-xs text-base-content/50">{formatDate(r.createdAt)}</span>,
    },
    { key: "actions",  header: "Actions",
      render: (r) => (
        <div className="flex gap-2">
          {r.status !== "APPROVED" && (
            <button
              className="btn btn-xs btn-success gap-1"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ id: r.airlineId, status: "APPROVED" })}
            >
              <CheckCircle size={12} /> Approve
            </button>
          )}
          {r.status === "APPROVED" && (
            <button
              className="btn btn-xs btn-error btn-outline gap-1"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ id: r.airlineId, status: "SUSPENDED" })}
            >
              <XCircle size={12} /> Suspend
            </button>
          )}
          {r.status === "SUSPENDED" && (
            <button
              className="btn btn-xs btn-warning gap-1"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ id: r.airlineId, status: "PENDING" })}
            >
              <RefreshCw size={12} /> Reset
            </button>
          )}
        </div>
      ),
    },
  ];

  const pendingCount = airlines.filter(a => a.status === "PENDING").length;

  return (
    <div>
      <PageHeader
        title="Airlines Management"
        subtitle="Approve new airlines to allow them to create flights and schedules"
      />

      {/* Pending alert */}
      {filter === "ALL" && pendingCount > 0 && (
        <div className="alert alert-warning mb-4 py-3">
          <Clock size={16} />
          <span className="text-sm font-medium">
            {pendingCount} airline{pendingCount > 1 ? "s" : ""} awaiting your approval
          </span>
          <button className="btn btn-xs btn-warning ml-auto" onClick={() => setFilter("PENDING")}>
            Review
          </button>
        </div>
      )}

      {/* Filter tabs */}
      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          <div className="flex items-center gap-1 p-3 border-b border-base-200">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`btn btn-xs ${filter === f ? "btn-primary" : "btn-ghost text-base-content/50"}`}
              >
                {f}
              </button>
            ))}
            <span className="ml-auto text-xs text-base-content/40">{airlines.length} results</span>
          </div>
          <div className="p-1">
            <DataTable
              columns={columns}
              data={airlines}
              loading={isLoading}
              emptyMessage={`No ${filter === "ALL" ? "" : filter.toLowerCase()} airlines found`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AirlinesPage;
