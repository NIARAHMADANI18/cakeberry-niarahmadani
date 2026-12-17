import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  Pending: "bg-status-pending/15 text-status-pending",
  Confirmed: "bg-status-confirmed/15 text-status-confirmed",
  "In Progress": "bg-status-progress/15 text-status-progress",
  Ready: "bg-status-ready/15 text-status-ready",
  Completed: "bg-status-completed/15 text-status-completed",
  Cancelled: "bg-status-cancelled/15 text-status-cancelled",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold",
        STYLES[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
