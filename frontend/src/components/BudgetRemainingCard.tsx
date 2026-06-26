import { IndianRupee } from "lucide-react";

export function BudgetRemainingCard({
  budget,
  spent,
}: {
  budget: number;
  spent: number;
}) {
  const remaining = Math.max(0, budget - spent);
  const pct = budget > 0 ? (spent / budget) * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
          <IndianRupee size={20} className="text-green-400" />
        </div>
        <div>
          <p className="text-2xl font-semibold">
            ₹{remaining.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-foreground/50">
            remaining of ₹{budget.toLocaleString("en-IN")}
          </p>
        </div>
      </div>
      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-green-400 transition-all"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}
