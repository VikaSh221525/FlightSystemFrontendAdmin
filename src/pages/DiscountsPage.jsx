import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Tag, Plus, Loader2, Percent, IndianRupee, X, ToggleLeft, ToggleRight, Globe, Pencil } from "lucide-react";
import { getAdminDiscounts, getAllDiscountsAdmin, createAdminDiscount, adminUpdateDiscount } from "../api/flight.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import { formatDate, formatRupees } from "../utils/format";
import toast from "react-hot-toast";

const DiscountsPage = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // discount row being edited
  const [tab, setTab] = useState("platform");
  const qc = useQueryClient();

  // ── Queries ─────────────────────────────────────────────────────────────────
  const { data: platformData, isLoading: platformLoading } = useQuery({
    queryKey: ["admin-discounts"],
    queryFn: getAdminDiscounts,
  });

  const { data: allData, isLoading: allLoading } = useQuery({
    queryKey: ["admin-discounts-all"],
    queryFn: getAllDiscountsAdmin,
    enabled: tab === "all",
  });

  // ── Create form ──────────────────────────────────────────────────────────────
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: { discountType: "PERCENTAGE", minBookingAmount: 0 },
  });
  const discountType = watch("discountType");

  // ── Edit form ────────────────────────────────────────────────────────────────
  const {
    register: regEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm();

  const openEdit = (row) => {
    setEditTarget(row);
    resetEdit({
      description: row.description || "",
      maxDiscount: row.maxDiscount ? (row.discountType === "FLAT" ? row.maxDiscount / 100 : row.maxDiscount) : "",
      minBookingAmount: row.minBookingAmount ? row.minBookingAmount / 100 : 0,
      validUntil: row.validUntil ? row.validUntil.slice(0, 10) : "",
      usageLimit: row.usageLimit ?? "",
    });
  };

  const closeEdit = () => setEditTarget(null);

  // ── Mutations ────────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (formData) => {
      const payload = {
        code: formData.code.toUpperCase(),
        description: formData.description || undefined,
        discountType: formData.discountType,
        value: Number(formData.value),
        maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : undefined,
        minBookingAmount: formData.minBookingAmount ? Number(formData.minBookingAmount) : 0,
        validUntil: new Date(formData.validUntil).toISOString(),
        usageLimit: formData.usageLimit ? Number(formData.usageLimit) : undefined,
      };
      return createAdminDiscount(payload);
    },
    onSuccess: () => {
      toast.success("Platform discount created!");
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      qc.invalidateQueries({ queryKey: ["admin-discounts-all"] });
      setShowCreateModal(false);
      reset();
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to create discount"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, payload }) => adminUpdateDiscount(id, payload),
    onSuccess: () => {
      toast.success("Discount updated!");
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      qc.invalidateQueries({ queryKey: ["admin-discounts-all"] });
      closeEdit();
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to update discount"),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminUpdateDiscount(id, { isActive }),
    onSuccess: (_, vars) => {
      toast.success(vars.isActive ? "Discount activated!" : "Discount deactivated!");
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      qc.invalidateQueries({ queryKey: ["admin-discounts-all"] });
    },
    onError: () => toast.error("Failed to update discount"),
  });

  const onEditSubmit = (formData) => {
    const payload = {};
    if (formData.description !== undefined) payload.description = formData.description;
    if (formData.maxDiscount !== "" && formData.maxDiscount !== undefined) payload.maxDiscount = Number(formData.maxDiscount);
    if (formData.minBookingAmount !== undefined) payload.minBookingAmount = Number(formData.minBookingAmount);
    if (formData.validUntil) payload.validUntil = new Date(formData.validUntil).toISOString();
    if (formData.usageLimit !== "" && formData.usageLimit !== undefined) payload.usageLimit = Number(formData.usageLimit);
    editMutation.mutate({ id: editTarget.discountId, payload });
  };

  const discounts = tab === "all" ? (allData?.data || []) : (platformData?.data || []);
  const isLoading = tab === "all" ? allLoading : platformLoading;

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns = [
    {
      key: "code",
      header: "Discount Code",
      render: (r) => (
        <div>
          <span className="badge badge-lg badge-primary font-mono font-bold">{r.code}</span>
          {r.description && <p className="text-xs text-base-content/50 mt-1">{r.description}</p>}
          {r.airlineName && (
            <p className="text-xs text-base-content/40 mt-0.5">✈ {r.airlineName} ({r.airlineCode})</p>
          )}
        </div>
      ),
    },
    {
      key: "scope",
      header: "Scope",
      render: (r) => (
        r.airlineId
          ? <span className="badge badge-sm badge-outline badge-warning">Airline</span>
          : <span className="badge badge-sm badge-outline badge-success flex items-center gap-1"><Globe size={10} /> Platform</span>
      ),
    },
    {
      key: "discountType",
      header: "Type & Value",
      render: (r) => (
        <div className="text-xs">
          <p className="font-semibold text-base-content flex items-center gap-1">
            {r.discountType === "PERCENTAGE"
              ? <><Percent size={12} className="text-primary" /> {r.value}% OFF</>
              : <><IndianRupee size={12} className="text-success" /> {formatRupees(r.value)} OFF</>}
          </p>
          {r.maxDiscount && <p className="text-base-content/40">Max cap: {formatRupees(r.maxDiscount)}</p>}
        </div>
      ),
    },
    {
      key: "minBooking",
      header: "Min Booking",
      render: (r) => (
        <span className="text-xs font-semibold text-base-content/70">
          {r.minBookingAmount ? formatRupees(r.minBookingAmount) : "None"}
        </span>
      ),
    },
    {
      key: "usage",
      header: "Usage",
      render: (r) => (
        <span className="text-xs text-base-content/70 font-mono">
          {r.usageCount || 0} {r.usageLimit ? `/ ${r.usageLimit}` : "uses"}
        </span>
      ),
    },
    {
      key: "validity",
      header: "Valid Until",
      render: (r) => {
        const isExpired = new Date(r.validUntil) < new Date();
        return (
          <div>
            <span className={`text-xs ${isExpired ? "text-error font-semibold" : "text-base-content/70"}`}>
              {formatDate(r.validUntil)}
            </span>
            {isExpired && <span className="badge badge-xs badge-error ml-1.5">Expired</span>}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openEdit(r)}
            className="btn btn-xs btn-outline gap-1"
            title="Edit discount"
          >
            <Pencil size={11} /> Edit
          </button>
          <button
            onClick={() => toggleMutation.mutate({ id: r.discountId, isActive: !r.isActive })}
            disabled={toggleMutation.isPending}
            className={`btn btn-xs gap-1 ${r.isActive ? "btn-error btn-outline" : "btn-success btn-outline"}`}
          >
            {r.isActive ? <><ToggleLeft size={11} /> Deactivate</> : <><ToggleRight size={11} /> Activate</>}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Platform Discounts"
        subtitle="Create and manage platform-wide promotional discount codes"
        action={
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary btn-sm gap-2">
            <Plus size={14} /> Create Discount
          </button>
        }
      />

      {/* Tabs */}
      <div className="tabs tabs-bordered mb-4">
        <button className={`tab tab-sm ${tab === "platform" ? "tab-active font-semibold" : ""}`} onClick={() => setTab("platform")}>
          Platform Discounts
        </button>
        <button className={`tab tab-sm ${tab === "all" ? "tab-active font-semibold" : ""}`} onClick={() => setTab("all")}>
          All Discounts (Oversight)
        </button>
      </div>

      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          <div className="p-1">
            <DataTable
              columns={columns}
              data={discounts}
              loading={isLoading}
              emptyMessage={tab === "platform" ? "No platform discounts created yet" : "No discounts found"}
            />
          </div>
        </div>
      </div>

      {/* ── Create Modal ──────────────────────────────────────────────────────── */}
      {showCreateModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-base-200 mb-4">
              <div className="flex items-center gap-2">
                <Tag className="text-primary" size={20} />
                <h3 className="font-bold text-base">Create Platform Discount</h3>
              </div>
              <button className="btn btn-sm btn-circle btn-ghost" onClick={() => setShowCreateModal(false)}><X size={16} /></button>
            </div>

            <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
              <div className="form-control">
                <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Discount Code</span></label>
                <input type="text" placeholder="e.g. BHARAT500" className={`input input-bordered input-sm uppercase font-mono ${errors.code ? "input-error" : ""}`} {...register("code", { required: "Code is required" })} />
                {errors.code && <span className="text-error text-xs mt-1">{errors.code.message}</span>}
              </div>

              <div className="form-control">
                <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Description</span></label>
                <input type="text" placeholder="e.g. Summer Special ₹500 off" className="input input-bordered input-sm" {...register("description")} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Type</span></label>
                  <select className="select select-bordered select-sm" {...register("discountType")}>
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">{discountType === "PERCENTAGE" ? "Percentage (%)" : "Flat Amount (₹)"}</span></label>
                  <input type="number" step="any" placeholder={discountType === "PERCENTAGE" ? "e.g. 15" : "e.g. 500"} className={`input input-bordered input-sm ${errors.value ? "input-error" : ""}`} {...register("value", { required: "Value is required", min: { value: 1, message: "Must be > 0" } })} />
                  {errors.value && <span className="text-error text-xs mt-1">{errors.value.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {discountType === "PERCENTAGE" && (
                  <div className="form-control">
                    <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Max Cap (₹)</span></label>
                    <input type="number" placeholder="e.g. 1000" className="input input-bordered input-sm" {...register("maxDiscount")} />
                  </div>
                )}
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Min Booking (₹)</span></label>
                  <input type="number" placeholder="e.g. 2000" className="input input-bordered input-sm" {...register("minBookingAmount")} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Valid Until</span></label>
                  <input type="date" className={`input input-bordered input-sm ${errors.validUntil ? "input-error" : ""}`} {...register("validUntil", { required: "Expiry date is required" })} />
                  {errors.validUntil && <span className="text-error text-xs mt-1">{errors.validUntil.message}</span>}
                </div>
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Usage Limit</span></label>
                  <input type="number" placeholder="e.g. 100" className="input input-bordered input-sm" {...register("usageLimit")} />
                </div>
              </div>

              <div className="modal-action pt-2">
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-sm btn-primary gap-2" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Create Discount
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Modal ────────────────────────────────────────────────────────── */}
      {editTarget && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-base-200 mb-4">
              <div className="flex items-center gap-2">
                <Pencil className="text-primary" size={18} />
                <div>
                  <h3 className="font-bold text-base">Edit Discount</h3>
                  <p className="text-xs text-base-content/50 font-mono">{editTarget.code}</p>
                </div>
              </div>
              <button className="btn btn-sm btn-circle btn-ghost" onClick={closeEdit}><X size={16} /></button>
            </div>

            <div className="alert alert-info alert-sm mb-4 py-2 text-xs">
              Discount code and type cannot be changed after creation.
            </div>

            <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
              <div className="form-control">
                <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Description</span></label>
                <input type="text" placeholder="e.g. Updated description" className="input input-bordered input-sm" {...regEdit("description")} />
              </div>

              {editTarget.discountType === "PERCENTAGE" && (
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Max Cap (₹)</span></label>
                  <input type="number" placeholder="e.g. 1000" className="input input-bordered input-sm" {...regEdit("maxDiscount")} />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Min Booking (₹)</span></label>
                  <input type="number" placeholder="e.g. 2000" className="input input-bordered input-sm" {...regEdit("minBookingAmount")} />
                </div>
                <div className="form-control">
                  <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Usage Limit</span></label>
                  <input type="number" placeholder="e.g. 100" className="input input-bordered input-sm" {...regEdit("usageLimit")} />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-0 pb-1"><span className="label-text text-xs font-semibold text-base-content/60 uppercase">Valid Until</span></label>
                <input type="date" className={`input input-bordered input-sm ${editErrors.validUntil ? "input-error" : ""}`} {...regEdit("validUntil", { required: "Expiry date is required" })} />
                {editErrors.validUntil && <span className="text-error text-xs mt-1">{editErrors.validUntil.message}</span>}
              </div>

              <div className="modal-action pt-2">
                <button type="button" className="btn btn-sm btn-ghost" onClick={closeEdit}>Cancel</button>
                <button type="submit" className="btn btn-sm btn-primary gap-2" disabled={editMutation.isPending}>
                  {editMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Pencil size={14} />} Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscountsPage;
