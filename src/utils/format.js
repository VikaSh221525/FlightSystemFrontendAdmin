import { format, formatDistanceToNow } from "date-fns";

export const formatRupees = (paise) => {
  if (paise == null) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return format(new Date(dateStr), "dd MMM yyyy");
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return "—";
  return format(new Date(dateStr), "dd MMM yyyy, HH:mm");
};

export const formatRelative = (dateStr) => {
  if (!dateStr) return "—";
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
};

export const formatNumber = (n) =>
  new Intl.NumberFormat("en-IN").format(n ?? 0);
