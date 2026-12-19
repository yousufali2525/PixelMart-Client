import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  approved: "border-green-200 bg-green-50 text-green-800",
  paid: "border-green-200 bg-green-50 text-green-800",
  completed: "border-green-200 bg-green-50 text-green-800",
  active: "border-green-200 bg-green-50 text-green-800",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  rejected: "border-red-200 bg-red-50 text-red-800",
  archived: "border-gray-200 bg-gray-100 text-gray-700",
};

const dotStyles: Record<string, string> = {
  approved: "bg-green-600",
  paid: "bg-green-600",
  completed: "bg-green-600",
  active: "bg-green-600",
  pending: "bg-amber-500",
  rejected: "bg-red-600",
  archived: "bg-gray-500",
};

type SellerStatusBadgeProps = {
  status?: string | null;
  label?: string;
  className?: string;
};

export function SellerStatusBadge({ status, label, className }: SellerStatusBadgeProps) {
  const key = String(status ?? "").toLowerCase();
  const text =
    label ??
    (key
      ? key.charAt(0).toUpperCase() + key.slice(1).toLowerCase()
      : "Unknown");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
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
