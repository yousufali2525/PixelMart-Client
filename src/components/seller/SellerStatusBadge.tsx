import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  approved: "border-green-200 bg-green-50 text-green-800",
  paid: "border-green-200 bg-green-50 text-green-800",
  completed: "border-green-200 bg-green-50 text-green-800",
  delivered: "border-green-200 bg-green-50 text-green-800",
  active: "border-green-200 bg-green-50 text-green-800",
  success: "border-green-200 bg-green-50 text-green-800",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  processing: "border-sky-200 bg-sky-50 text-sky-800",
  shipped: "border-sky-200 bg-sky-50 text-sky-800",
  rejected: "border-red-200 bg-red-50 text-red-800",
  failed: "border-red-200 bg-red-50 text-red-800",
  cancelled: "border-red-200 bg-red-50 text-red-800",
  canceled: "border-red-200 bg-red-50 text-red-800",
  refunded: "border-purple-200 bg-purple-50 text-purple-800",
  archived: "border-gray-200 bg-gray-100 text-gray-700",
  inactive: "border-gray-200 bg-gray-100 text-gray-700",
  disabled: "border-gray-200 bg-gray-100 text-gray-700",
  draft: "border-gray-200 bg-gray-100 text-gray-700",
};

const dotStyles: Record<string, string> = {
  approved: "bg-green-600",
  paid: "bg-green-600",
  completed: "bg-green-600",
  delivered: "bg-green-600",
  active: "bg-green-600",
  success: "bg-green-600",
  pending: "bg-amber-500",
  processing: "bg-sky-500",
  shipped: "bg-sky-500",
  rejected: "bg-red-600",
  failed: "bg-red-600",
  cancelled: "bg-red-600",
  canceled: "bg-red-600",
  refunded: "bg-purple-600",
  archived: "bg-gray-500",
  inactive: "bg-gray-500",
  disabled: "bg-gray-500",
  draft: "bg-gray-500",
};

type SellerStatusBadgeProps = {
  status?: string | null;
  label?: string;
  className?: string;
};

export function SellerStatusBadge({ status, label, className }: SellerStatusBadgeProps) {
  const key = String(status ?? "").trim().toLowerCase();
  const text =
    label ??
    (key
      ? key.charAt(0).toUpperCase() + key.slice(1).toLowerCase()
      : "Unknown");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        statusStyles[key] ?? "border-gray-200 bg-gray-50 text-gray-700",
        className
      )}
    >
      <span
        className={cn("size-1.5 shrink-0 rounded-full", dotStyles[key] ?? "bg-gray-400")}
        aria-hidden="true"
      />
      {text}
    </span>
  );
}
