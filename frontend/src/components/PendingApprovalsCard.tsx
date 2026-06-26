import { Clock, ArrowRight, Inbox } from "lucide-react";
import { Badge } from "./Badge";

export function PendingApprovalsCard({
  approvals,
}: {
  approvals: {
    id: string;
    order_type: string;
    total_amount: number | null;
    created_at: string;
  }[];
}) {
  if (!approvals.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-foreground/40">
        <Inbox size={24} />
        <p className="text-sm">All caught up</p>
        <p className="text-xs">No pending approvals</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {approvals.map((a) => (
        <div
          key={a.id}
          className="flex items-center justify-between p-3 rounded-lg bg-white/5"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Clock size={16} className="text-foreground/40 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium capitalize truncate">
                {a.order_type} order
              </p>
              <p className="text-xs text-foreground/50">
                {new Date(a.created_at).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {a.total_amount !== null && (
              <span className="text-xs font-medium">
                ₹{a.total_amount.toLocaleString("en-IN")}
              </span>
            )}
            <Badge variant="accent">Pending</Badge>
          </div>
        </div>
      ))}
      <a
        href="/approvals"
        className="flex items-center justify-center gap-1 mt-2 text-xs text-accent hover:underline"
      >
        View all approvals <ArrowRight size={12} />
      </a>
    </div>
  );
}
