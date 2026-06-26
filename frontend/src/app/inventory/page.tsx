"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { CardSkeleton, ListSkeleton } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";

type InventoryItem = {
  id: string;
  item_name: string;
  quantity: number;
  unit: string;
  max_capacity: number;
  daily_consumption: number;
  stock_percentage: number;
  days_until_depletion: number | null;
  is_low: boolean;
  last_restocked: string | null;
};

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchInventory = () => {
    setLoading(true);
    apiFetch<{ items: InventoryItem[] }>("/inventory")
      .then((d) => setItems(d.items || []))
      .catch(() => {
        setError("Could not connect to backend");
        toast("error", "Could not connect to backend");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const updateItem = (itemId: string, quantity: number) => {
    setUpdating(itemId);
    apiFetch("/inventory/update", {
      method: "POST",
      body: JSON.stringify({ item_id: itemId, quantity }),
    })
      .then(() => {
        toast("success", "Inventory updated");
        fetchInventory();
      })
      .catch(() => toast("error", "Failed to update inventory"))
      .finally(() => setUpdating(null));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-20 bg-white/5 rounded animate-pulse" />
            <div className="h-3 w-36 bg-white/5 rounded animate-pulse" />
          </div>
        </div>
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Inventory</h1>
          <p className="text-xs text-foreground/50 mt-0.5">
            Pantry ledger with depletion forecasts
          </p>
        </div>
        <button
          onClick={fetchInventory}
          className="px-3 py-1.5 rounded-lg bg-white/5 text-sm text-foreground/70 hover:bg-white/10 transition-colors"
        >
          Refresh
        </button>
      </div>

      <Card>
        <CardHeader
          title="Pantry Items"
          subtitle={`${items.length} items tracked`}
        />
        {items.length === 0 && (
          <div className="text-center py-8 text-foreground/40 text-sm">
            No inventory items yet. Seed the database to get started.
          </div>
        )}
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-lg bg-white/5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {item.item_name}
                    </span>
                    {item.is_low && (
                      <Badge variant="danger">Low Stock</Badge>
                    )}
                  </div>
                  <p className="text-xs text-foreground/50 mt-0.5">
                    {item.quantity} / {item.max_capacity} {item.unit} ·{" "}
                    {item.daily_consumption} {item.unit}/day consumption
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">
                    {item.stock_percentage}%
                  </div>
                  <div className="text-xs text-foreground/50">
                    {item.days_until_depletion !== null
                      ? `Runs out ${item.days_until_depletion === 1 ? "tomorrow" : `in ${item.days_until_depletion} days`}`
                      : "N/A"}
                  </div>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    item.is_low ? "bg-red-400" : "bg-accent"
                  }`}
                  style={{
                    width: `${Math.min(item.stock_percentage, 100)}%`,
                  }}
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    updateItem(item.id, Math.max(0, item.quantity - 1))
                  }
                  disabled={updating === item.id || item.quantity <= 0}
                  className="px-2 py-1 rounded bg-white/10 text-xs hover:bg-white/20 disabled:opacity-30 transition-colors"
                >
                  -1
                </button>
                <span className="text-xs text-foreground/50">
                  Quick adjust
                </span>
                <button
                  onClick={() =>
                    updateItem(item.id, item.quantity + 1)
                  }
                  disabled={updating === item.id}
                  className="px-2 py-1 rounded bg-white/10 text-xs hover:bg-white/20 disabled:opacity-30 transition-colors"
                >
                  +1
                </button>
                {updating === item.id && (
                  <span className="text-xs text-foreground/40">
                    Updating...
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
