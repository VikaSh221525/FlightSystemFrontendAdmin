import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, UserX, UserCheck } from "lucide-react";
import { getAdminUsers, updateUserStatus } from "../api/auth.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import { formatDate } from "../utils/format";
import toast from "react-hot-toast";

const ROLE_FILTERS   = ["ALL", "USER", "AIRLINE_AUTHORITY", "ADMIN"];
const STATUS_FILTERS = ["ALL", "ACTIVE", "BANNED"];

const UsersPage = () => {
  const [role,   setRole]   = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page,   setPage]   = useState(1);
  const qc = useQueryClient();

  const params = {
    page, limit: 20,
    ...(role   !== "ALL" && { role }),
    ...(status !== "ALL" && { status }),
    ...(search.trim()    && { search: search.trim() }),
  };

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", params],
    queryFn: () => getAdminUsers(params),
    keepPreviousData: true,
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }) => updateUserStatus(id, status),
    onSuccess: (_, vars) => {
      toast.success(`User ${vars.status === "BANNED" ? "banned" : "unbanned"}`);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["auth-dashboard"] });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Action failed"),
  });

  const users = data?.data || [];

  const columns = [
    { key: "email", header: "Email",
      render: (r) => (
        <div>
          <p className="font-medium text-sm text-base-content">{r.email}</p>
          <p className="text-xs text-base-content/40">{r.name || "No name set"}</p>
        </div>
      ),
    },
    { key: "role", header: "Role",
      render: (r) => (
        <span className={`badge badge-sm badge-outline text-xs ${
          r.role === "ADMIN" ? "badge-error" :
          r.role === "AIRLINE_AUTHORITY" ? "badge-info" : "badge-ghost"
        }`}>
          {r.role === "AIRLINE_AUTHORITY" ? "Airline" : r.role}
        </span>
      ),
    },
    { key: "status", header: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    { key: "createdAt", header: "Joined",
      render: (r) => <span className="text-xs text-base-content/50">{formatDate(r.createdAt)}</span>,
    },
    { key: "actions", header: "Actions",
      render: (r) => r.role === "ADMIN" ? (
        <span className="text-xs text-base-content/30">Protected</span>
      ) : r.status === "ACTIVE" ? (
        <button
          className="btn btn-xs btn-error btn-outline gap-1"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ id: r.userId, status: "BANNED" })}
        >
          <UserX size={12} /> Ban
        </button>
      ) : (
        <button
          className="btn btn-xs btn-success gap-1"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ id: r.userId, status: "ACTIVE" })}
        >
          <UserCheck size={12} /> Unban
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="User Management" subtitle="Manage platform users and access control" />

      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 p-4 border-b border-base-200">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input
                type="text"
                placeholder="Search by email..."
                className="input input-bordered input-sm w-full pl-8 h-8"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <div className="flex gap-1">
              {ROLE_FILTERS.map(r => (
                <button key={r} onClick={() => { setRole(r); setPage(1); }}
                  className={`btn btn-xs ${role === r ? "btn-primary" : "btn-ghost text-base-content/50"}`}>
                  {r === "AIRLINE_AUTHORITY" ? "Airline" : r}
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              {STATUS_FILTERS.map(s => (
                <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                  className={`btn btn-xs ${status === s ? "btn-neutral" : "btn-ghost text-base-content/50"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="p-1">
            <DataTable columns={columns} data={users} loading={isLoading} emptyMessage="No users found" />
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
            <span className="text-xs text-base-content/40">Page {page}</span>
            <div className="flex gap-2">
              <button className="btn btn-xs btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
              <button className="btn btn-xs btn-ghost" disabled={users.length < 20} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
