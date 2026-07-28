const STATUS_MAP = {
  // Airline
  APPROVED:   "badge-success",
  PENDING:    "badge-warning",
  SUSPENDED:  "badge-error",
  // User
  ACTIVE:     "badge-success",
  BANNED:     "badge-error",
  // Schedule
  ONTIME:     "badge-success",
  DELAYED:    "badge-warning",
  CANCELLED:  "badge-error",
  COMPLETED:  "badge-ghost",
  // Booking
  CONFIRMED:  "badge-success",
  EXPIRED:    "badge-ghost",
  // Payment
  COMPLETE:   "badge-success",
  FAILED:     "badge-error",
  REFUNDED:   "badge-info",
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_MAP[status?.toUpperCase()] || "badge-ghost";
  return (
    <span className={`badge badge-sm font-semibold ${cls}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
