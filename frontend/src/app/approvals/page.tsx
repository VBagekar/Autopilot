"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { CardSkeleton } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { formatCurrency } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { CheckCircle, Clock, Loader2, Terminal, Inbox } from "lucide-react";

type ApprovalItem = {
  id: string;
  order_type: string;
  status: string;
  items: { items?: { name: string; qty: number; price?: number; unit?: string }[] };
  total_amount: number | null;
  transaction_id: string | null;
  execution_log: string | null;
  created_at: string;
};

export default function Approvals() {
  const [pending, setPending] = useState<ApprovalItem[]>([]);
  const [executed, setExecuted] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLog, setShowLog] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchApprovals = () => {
    setLoading(true);
    apiFetch<{ pending: ApprovalItem[]; executed: ApprovalItem[] }>("/approvals")
      .then((d) => {
        setPending(d.pending || []);
        setExecuted(d.executed || []);
      })
      .catch(() => {
        setError("Could not connect to backend");
        toast("error", "Could not connect to backend");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const approveOrder = (orderId: string) => {
    setApproving(orderId);
    setError(null);
    apiFetch<{ success: boolean; message: string; execution_log?: string }>(
      "/approve-order",
      {
        method: "POST",
        body: JSON.stringify({ order_id: orderId }),
      }
    )
      .then((d) => {
        if (d.success) {
          toast("success", "Order approved and executed");
          fetchApprovals();
          if (d.execution_log) {
            setShowLog(orderId);
          }
        } else {
          setError(d.message || "Failed to approve");
          toast("error", d.message || "Failed to approve");
        }
      })
      .catch(() => {
        setError("Failed to connect. Is the backend running?");
        toast("error", "Failed to connect to backend");
      })
      .finally(() => setApproving(null));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-28 bg-white/5 rounded animate-pulse" />
            <div className="h-3 w-36 bg-white/5 rounded animate-pulse" />
          </div>
        </div>
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Approval Center</h1>
          <p className="text-xs text-foreground/50 mt-0.5">
            Review and approve orders
          </p>
        </div>
        <button
          onClick={fetchApprovals}
          className="px-3 py-1.5 rounded-lg bg-white/5 text-sm text-foreground/70 hover:bg-white/10 transition-colors"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
        </div>
      )}

      <Card>
        <CardHeader
          title="Pending Approvals"
          subtitle={
            pending.length
              ? `${pending.length} order(s) awaiting review`
              : "No pending approvals"
          }
        />
        {pending.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-foreground/40">
            <Inbox size={24} />
            <p className="text-sm">All caught up</p>
            <p className="text-xs">Generate a meal plan to create an order</p>
          </div>
        )}
        <div className="space-y-3">
          {pending.map((order) => (
            <div
              key={order.id}
              className="p-4 rounded-lg border border-white/10 bg-white/[0.02]"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium capitalize">
                      {order.order_type} Order
                    </span>
                    <Badge
                      variant={
                        order.order_type === "instamart" ? "accent" : "default"
                      }
                    >
                      {order.order_type}
                    </Badge>
                  </div>
                  <p className="text-xs text-foreground/50 mt-0.5">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <Badge variant="warning">
                  <Clock size={10} className="mr-1" />
                  Pending
                </Badge>
              </div>

              <div className="mb-3">
                {order.items?.items && (
                  <div className="space-y-1">
                    {order.items.items.map(
                      (
                        item: {
                          name: string;
                          qty: number;
                          price?: number;
                          unit?: string;
                        },
                        idx: number
                      ) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-foreground/80">
                            {item.name}
                            <span className="text-foreground/50">
                              {" "}
                              x{item.qty}
                            </span>
                          </span>
                          {item.price && (
                            <span className="text-foreground/60 text-xs">
                              {formatCurrency(item.price * item.qty)}
                            </span>
                          )}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-foreground/50">
                  {order.items?.items?.length || 0} item(s)
                </span>
                <button
                  onClick={() => approveOrder(order.id)}
                  disabled={approving === order.id}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
                >
                  {approving === order.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle size={14} />
                  )}
                  {approving === order.id ? "Processing..." : "Approve & Execute"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {executed.length > 0 && (
        <Card>
          <CardHeader
            title="Execution History"
            subtitle={`${executed.length} completed order(s)`}
          />
          <div className="space-y-3">
            {executed.map((order) => (
              <div key={order.id}>
                <div
                  className="p-4 rounded-lg bg-white/5 cursor-pointer"
                  onClick={() =>
                    setShowLog(showLog === order.id ? null : order.id)
                  }
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium capitalize">
                          {order.order_type} Order
                        </span>
                        <Badge variant="success">Executed</Badge>
                      </div>
                      {order.transaction_id && (
                        <p className="text-xs text-accent mt-0.5">
                          TX: {order.transaction_id}
                        </p>
                      )}
                      {order.total_amount !== null && (
                        <p className="text-xs text-foreground/50">
                          Total: {formatCurrency(order.total_amount)}
                        </p>
                      )}
                    </div>
                    <Terminal size={16} className="text-foreground/30" />
                  </div>
                </div>

                {showLog === order.id && order.execution_log && (
                  <div className="mt-2 p-3 rounded-lg bg-black/40 border border-white/5 font-mono text-xs text-green-400 whitespace-pre-wrap">
                    {order.execution_log}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
