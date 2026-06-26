"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { CardSkeleton } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { formatDate } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { Loader2, RefreshCw } from "lucide-react";

type MealSlot = {
  id: string;
  day: string;
  meal_type: string;
  dish_name: string;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
};

type MealPlan = {
  id: string;
  week_start: string;
  week_end: string;
  slots: MealSlot[];
};

const mealOrder = ["breakfast", "lunch", "snack", "dinner"];

export default function Planner() {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    apiFetch<MealPlan | null>("/meals/latest")
      .then((p) => {
        if (p) setPlan(p);
      })
      .catch(() => {
        setError("Could not connect to backend");
        toast("error", "Could not connect to backend");
      })
      .finally(() => setLoading(false));
  }, []);

  const generatePlan = () => {
    setGenerating(true);
    setError(null);
    toast("info", "Generating meal plan with AI...");
    apiFetch<{ plan_id: string }>("/generate-plan", {
      method: "POST",
      body: JSON.stringify({ preferences: "balanced, vegetarian" }),
    })
      .then((d) => {
        if (d.plan_id) {
          apiFetch<MealPlan>(`/meals/plan/${d.plan_id}`)
            .then(setPlan)
            .catch(() => toast("error", "Could not load generated plan"))
            .finally(() => setGenerating(false));
        } else {
          setGenerating(false);
        }
      })
      .catch(() => {
        setError("Failed to generate plan. Is the backend running?");
        toast("error", "Failed to generate meal plan");
        setGenerating(false);
      });
  };

  const groupedSlots = plan
    ? plan.slots.reduce<Record<string, MealSlot[]>>((acc, slot) => {
        if (!acc[slot.day]) acc[slot.day] = [];
        acc[slot.day].push(slot);
        return acc;
      }, {})
    : {};

  const sortedDays = Object.keys(groupedSlots).sort();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-28 bg-white/5 rounded animate-pulse" />
            <div className="h-3 w-36 bg-white/5 rounded animate-pulse" />
          </div>
        </div>
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Weekly Planner</h1>
          <p className="text-xs text-foreground/50 mt-0.5">
            AI-generated meal schedule
          </p>
        </div>
        <button
          onClick={generatePlan}
          disabled={generating}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
        >
          {generating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <RefreshCw size={14} />
          )}
          {generating ? "Generating..." : "Generate Week"}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
        </div>
      )}

      {generating && (
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <Loader2 size={24} className="animate-spin text-accent mx-auto mb-3" />
            <p className="text-sm text-foreground/60">
              Gemini is creating your meal plan...
            </p>
          </div>
        </div>
      )}

      {!generating && !plan && !error && (
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <p className="text-foreground/40 text-sm">
              No meal plan yet. Click "Generate Week" to create one.
            </p>
          </div>
        </div>
      )}

      {plan && !generating && (
        <div className="space-y-4">
          {sortedDays.map((day) => (
            <Card key={day}>
              <CardHeader title={formatDate(day)} />
              <div className="space-y-2">
                {mealOrder.map((type) => {
                  const slot = groupedSlots[day]?.find(
                    (s) => s.meal_type === type
                  );
                  if (!slot) return null;
                  return (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium uppercase text-foreground/50 w-16">
                          {type}
                        </span>
                        <span className="text-sm">{slot.dish_name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-foreground/50">
                        {slot.calories && <span>{slot.calories} cal</span>}
                        {slot.protein_g && <span>P:{slot.protein_g}g</span>}
                        {slot.carbs_g && <span>C:{slot.carbs_g}g</span>}
                        {slot.fat_g && <span>F:{slot.fat_g}g</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
