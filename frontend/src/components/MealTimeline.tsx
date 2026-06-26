import { Utensils } from "lucide-react";

const mealIcons: Record<string, string> = {
  breakfast: "🌅",
  lunch: "☀️",
  dinner: "🌙",
  snack: "🍿",
};

export function MealTimeline({
  meals,
}: {
  meals: { meal_type: string; dish_name: string; calories?: number | null }[];
}) {
  if (!meals.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-foreground/40">
        <Utensils size={24} />
        <p className="text-sm">No meals today</p>
        <p className="text-xs">Generate a plan from the Planner page</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {meals.map((meal, i) => (
        <div
          key={i}
          className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
        >
          <span className="text-lg">{mealIcons[meal.meal_type] || "🍽️"}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium capitalize">{meal.meal_type}</p>
            <p className="text-xs text-foreground/60 truncate">
              {meal.dish_name}
            </p>
          </div>
          {meal.calories && (
            <span className="text-xs text-foreground/50">{meal.calories} cal</span>
          )}
        </div>
      ))}
    </div>
  );
}
