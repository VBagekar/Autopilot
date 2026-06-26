import { Flame } from "lucide-react";

export function DailyCaloriesCard({ total }: { total: number }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
        <Flame size={20} className="text-orange-400" />
      </div>
      <div>
        <p className="text-2xl font-semibold">{total}</p>
        <p className="text-xs text-foreground/50">kcal today</p>
      </div>
    </div>
  );
}
