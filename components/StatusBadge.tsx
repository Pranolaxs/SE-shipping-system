import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status:
    | "pending"
    | "in-transit"
    | "delivered"
    | "exception"
    | "planned"
    | "in_transit"
    | "completed"
    | "cancelled";
  className?: string;
}

const statusConfig = {
  pending: {
    label: "Pending",
    className: "bg-warning text-warning-foreground",
  },
  planned: {
    label: "Planned",
    className: "bg-warning text-warning-foreground",
  },
  "in-transit": {
    label: "In Transit",
    className: "bg-status-in-transit text-white",
  },
  in_transit: {
    label: "In Transit",
    className: "bg-status-in-transit text-white",
  },
  delivered: {
    label: "Delivered",
    className: "bg-success text-success-foreground",
  },
  completed: {
    label: "Completed",
    className: "bg-success text-success-foreground",
  },
  exception: {
    label: "Exception",
    className: "bg-destructive text-destructive-foreground",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive text-destructive-foreground",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
