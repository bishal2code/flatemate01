import { cn } from "cn";

export type StatusKind =
  | "available"
  | "booked"
  | "pending"
  | "accepted"
  | "rejected"
  | "own"
  | "rented"
  | "active";

const STYLES: Record<StatusKind, string> = {
  available: "border-teal-200/80 bg-teal-50 text-teal-700",
  booked: "border-slate-200 bg-slate-100 text-slate-600",
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  accepted: "border-teal-200/80 bg-teal-50 text-teal-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  own: "border-teal-200/80 bg-teal-50 text-teal-700",
  rented: "border-teal-200/80 bg-teal-50 text-teal-700",
  active: "border-teal-200/80 bg-teal-50 text-teal-700",
};

const LABELS: Record<StatusKind, string> = {
  available: "Available",
  booked: "Booked",
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  own: "Own Flat",
  rented: "Rented Flat",
  active: "Active Profile",
};

export function StatusBadge({
  kind,
  children,
  className,
}: {
  kind: StatusKind;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLES[kind],
        className
      )}
    >
      {children ?? LABELS[kind]}
    </span>
  );
}
