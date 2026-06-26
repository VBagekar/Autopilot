import { CheckCheck, CalendarX } from "lucide-react";

export function WeeklyProgressCard({
  progress,
}: {
  progress: { day: string; day_name: string; meals_count: number }[];
}) {
  if (!progress.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-foreground/40">
        <CalendarX size={24} />
        <p className="text-sm">No meals planned</p>
        <p className="text-xs">Generate a plan to get started</p>
      </div>
    );
  }

  const total = progress.reduce((s, d) => s + d.meals_count, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
          <CheckCheck size={20} className="text-blue-400" />
        </div>
        <div>
          <p className="text-2xl font-semibold">{total}</p>
          <p className="text-xs text-foreground/50">
            meals planned this week
          </p>
        </div>
      </div>
      <div className="space-y-1.5">
        {progress.map((d) => (
          <div key={d.day} className="flex items-center gap-2">
            <span className="text-xs text-foreground/50 w-20 shrink-0">
              {d.day_name}
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-400 transition-all"
                style={{
                  width: `${(d.meals_count / Math.max(...progress.map((p) => p.meals_count))) * 100}%`,
                }}
              />
            </div>
            <span className="text-xs text-foreground/60 w-4 text-right">
              {d.meals_count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
