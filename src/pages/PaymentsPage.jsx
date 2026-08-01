import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, IndianRupee, RotateCcw, Search, CheckCircle2 } from "lucide-react";
import { getAdminPayments, getPaymentDashboard } from "../api/payment.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import StatCard from "../components/ui/StatCard";
import { formatDate, formatRupees, formatNumber } from "../utils/format";

const STATUS_FILTERS = ["ALL", "COMPLETE", "PENDING", "FAILED", "REFUNDED"];

const PaymentsPage = () => {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: 20,
    ...(filter !== "ALL" && { status: filter }),
    ...(search.trim() && { search: search.trim() }),
  };

  const { data: paymentsRes, isLoading } = useQuery({
    queryKey: ["admin-payments", params],
    queryFn: () => getAdminPayments(params),
    keepPreviousData: true,
  });

  const { data: statsRes } = useQuery({
    queryKey: ["payment-dashboard"],
    queryFn: getPaymentDashboard,
  });

  const payments = paymentsRes?.data || [];
  const stats = statsRes?.data || {};

  const columns = [
    {
      key: "paymentId",
      header: "Payment ID",
      render: (r) => (
        <div>
          <span className="font-mono text-xs font-semibold text-base-content">{r.paymentId?.slice(0, 16)}…</span>
          <p className="text-[11px] text-base-content/40">{formatDate(r.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "bookingId",
      header: "Booking ID",
      render: (r) => (
        <span className="font-mono text-xs text-base-content/70">{r.bookingId?.slice(0, 16)}…</span>
      ),
    },
    {
      key: "razorpayPaymentId",
      header: "Gateway Ref",
      render: (r) => (
        <span className="font-mono text-xs text-info">{r.razorpayPaymentId || r.razorpayOrderId || "N/A"}</span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (r) => (
        <span className="font-bold text-sm text-success">{formatRupees(r.amount)}</span>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (r) => (
        <span className="badge badge-sm badge-ghost uppercase text-[10px] font-mono">
          {r.paymentMethod || "CARD/UPI"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payments Management"
        subtitle="Monitor revenue collections, transaction logs, and refund histories"
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={IndianRupee}
          label="Total Revenue"
          value={formatRupees(stats.totalCollected || 0)}
          sub="Confirmed payments"
          accent="text-success"
        />
        <StatCard
          icon={CheckCircle2}
          label="Today's Collection"
          value={formatRupees(stats.todayCollected || 0)}
          sub="Collected today"
          accent="text-primary"
        />
        <StatCard
          icon={RotateCcw}
          label="Total Refunded"
          value={formatRupees(stats.totalRefunded || 0)}
          sub={`${stats.refundCount || 0} refunds processed`}
          accent="text-info"
        />
        <StatCard
          icon={CreditCard}
          label="Payment Gateway"
          value="Razorpay"
          sub="Live Environment"
          accent="text-warning"
        />
      </div>

      {/* Payments Table */}
      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 p-4 border-b border-base-200">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input
                type="text"
                placeholder="Search Gateway Ref or Payment ID..."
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
              data={payments}
              loading={isLoading}
              emptyMessage="No payment transactions found"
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
                disabled={payments.length < 20}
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

export default PaymentsPage;
