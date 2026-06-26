import { Badge } from "./Badge";
import { PackageCheck } from "lucide-react";

export function InventoryAlertCard({
  alerts,
}: {
  alerts: {
    item_name: string;
    quantity: number;
    unit: string;
    stock_percentage: number;
    days_until_depletion?: number | null;
  }[];
}) {
  if (!alerts.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-foreground/40">
        <PackageCheck size={24} />
        <p className="text-sm">All stocked up</p>
        <p className="text-xs">No inventory alerts</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert, i) => (
        <div
          key={i}
          className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/10"
        >
          <div>
            <p className="text-sm font-medium">{alert.item_name}</p>
            <p className="text-xs text-foreground/60">
              {alert.quantity} {alert.unit} remaining
              {alert.days_until_depletion !== null &&
                alert.days_until_depletion !== undefined &&
                ` · Runs out ${alert.days_until_depletion === 1 ? "tomorrow" : `in ${alert.days_until_depletion} days`}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-red-400"
                style={{ width: `${Math.min(alert.stock_percentage, 100)}%` }}
              />
            </div>
            <Badge variant="danger">{alert.stock_percentage}%</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}
