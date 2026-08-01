import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Tag, Plus, Loader2, Calendar, Percent, IndianRupee, X } from "lucide-react";
import { getAdminDiscounts, createAdminDiscount } from "../api/flight.api";
import DataTable from "../components/ui/DataTable";
import StatusBadge from "../components/ui/StatusBadge";
import PageHeader from "../components/ui/PageHeader";
import { formatDate, formatRupees } from "../utils/format";
import toast from "react-hot-toast";

const DiscountsPage = () => {
  const [showModal, setShowModal] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-discounts"],
    queryFn: getAdminDiscounts,
  });

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      discountType: "PERCENTAGE",
      minBookingAmount: 0,
    },
  });

  const discountType = watch("discountType");

  const mutation = useMutation({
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
      toast.success("Platform discount created successfully!");
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      setShowModal(false);
      reset();
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to create discount"),
  });

  const discounts = data?.data || [];

  const columns = [
    {
      key: "code",
      header: "Discount Code",
      render: (r) => (
        <div>
          <span className="badge badge-lg badge-primary font-mono font-bold">{r.code}</span>
          {r.description && <p className="text-xs text-base-content/50 mt-1">{r.description}</p>}
        </div>
      ),
    },
    {
      key: "discountType",
      header: "Type & Value",
      render: (r) => (
        <div className="text-xs">
          <p className="font-semibold text-base-content flex items-center gap-1">
            {r.discountType === "PERCENTAGE" ? (
              <><Percent size={12} className="text-primary" /> {r.value}% OFF</>
            ) : (
              <><IndianRupee size={12} className="text-success" /> ₹{r.value} OFF</>
            )}
          </p>
          {r.maxDiscount && (
            <p className="text-base-content/40">Max cap: ₹{r.maxDiscount}</p>
          )}
        </div>
      ),
    },
    {
      key: "minBooking",
      header: "Min Booking",
      render: (r) => (
        <span className="text-xs font-semibold text-base-content/70">
          {r.minBookingAmount ? `₹${r.minBookingAmount}` : "None"}
        </span>
      ),
    },
    {
      key: "usage",
      header: "Usage Count",
      render: (r) => (
        <span className="text-xs text-base-content/70 font-mono">
          {r.usedCount || 0} {r.usageLimit ? `/ ${r.usageLimit}` : "uses"}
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
  ];

  return (
    <div>
      <PageHeader
        title="Platform Discounts"
        subtitle="Create and manage platform-wide promotional discount codes"
        action={
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary btn-sm gap-2"
          >
            <Plus size={14} /> Create Discount
          </button>
        }
      />

      <div className="card bg-base-100 border border-base-200 card-shadow">
        <div className="card-body p-0">
          <div className="p-1">
            <DataTable
              columns={columns}
              data={discounts}
              loading={isLoading}
              emptyMessage="No platform discounts created yet"
            />
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-base-200 mb-4">
              <div className="flex items-center gap-2">
                <Tag className="text-primary" size={20} />
                <h3 className="font-bold text-base">Create Platform Discount</h3>
              </div>
              <button
                className="btn btn-sm btn-circle btn-ghost"
                onClick={() => setShowModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
              <div className="form-control">
                <label className="label py-0 pb-1">
                  <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Discount Code</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. BHARAT500"
                  className={`input input-bordered input-sm uppercase font-mono ${errors.code ? "input-error" : ""}`}
                  {...register("code", { required: "Code is required" })}
                />
                {errors.code && <span className="text-error text-xs mt-1">{errors.code.message}</span>}
              </div>

              <div className="form-control">
                <label className="label py-0 pb-1">
                  <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Description</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Summer Special ₹500 off"
                  className="input input-bordered input-sm"
                  {...register("description")}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-control">
                  <label className="label py-0 pb-1">
                    <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Type</span>
                  </label>
                  <select className="select select-bordered select-sm" {...register("discountType")}>
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label py-0 pb-1">
                    <span className="label-text text-xs font-semibold text-base-content/60 uppercase">
                      {discountType === "PERCENTAGE" ? "Percentage (%)" : "Flat Amount (₹)"}
                    </span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder={discountType === "PERCENTAGE" ? "e.g. 15" : "e.g. 500"}
                    className={`input input-bordered input-sm ${errors.value ? "input-error" : ""}`}
                    {...register("value", { required: "Value is required", min: { value: 1, message: "Must be > 0" } })}
                  />
                  {errors.value && <span className="text-error text-xs mt-1">{errors.value.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {discountType === "PERCENTAGE" && (
                  <div className="form-control">
                    <label className="label py-0 pb-1">
                      <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Max Cap (₹)</span>
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 1000"
                      className="input input-bordered input-sm"
                      {...register("maxDiscount")}
                    />
                  </div>
                )}

                <div className="form-control">
                  <label className="label py-0 pb-1">
                    <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Min Booking (₹)</span>
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 2000"
                    className="input input-bordered input-sm"
                    {...register("minBookingAmount")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-control">
                  <label className="label py-0 pb-1">
                    <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Valid Until</span>
                  </label>
                  <input
                    type="date"
                    className={`input input-bordered input-sm ${errors.validUntil ? "input-error" : ""}`}
                    {...register("validUntil", { required: "Expiry date is required" })}
                  />
                  {errors.validUntil && <span className="text-error text-xs mt-1">{errors.validUntil.message}</span>}
                </div>

                <div className="form-control">
                  <label className="label py-0 pb-1">
                    <span className="label-text text-xs font-semibold text-base-content/60 uppercase">Usage Limit</span>
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 100"
                    className="input input-bordered input-sm"
                    {...register("usageLimit")}
                  />
                </div>
              </div>

              <div className="modal-action pt-2">
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-sm btn-primary gap-2"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  Create Discount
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
