"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { MealTimeline } from "@/components/MealTimeline";
import { InventoryAlertCard } from "@/components/InventoryAlertCard";
import { DailyCaloriesCard } from "@/components/DailyCaloriesCard";
import { BudgetRemainingCard } from "@/components/BudgetRemainingCard";
import { PendingApprovalsCard } from "@/components/PendingApprovalsCard";
import { WeeklyProgressCard } from "@/components/WeeklyProgressCard";
import { CardSkeleton, StatCardSkeleton } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { Activity, ExternalLink, Calendar, Package, ThumbsUp, Sparkles, ShoppingCart } from "lucide-react";

type PendingApproval = {
  id: string;
  order_type: string;
  total_amount: number | null;
  created_at: string;
};

type DayProgress = {
  day: string;
  day_name: string;
  meals_count: number;
};

type DashboardData = {
  active_monitoring: boolean;
  pending_approvals_count: number;
  pending_approvals: PendingApproval[];
  today_meals: {
    meal_type: string;
    dish_name: string;
    calories: number | null;
  }[];
  inventory_alerts: {
    item_name: string;
    quantity: number;
    unit: string;
    stock_percentage: number;
    days_until_depletion: number | null;
    is_low: boolean;
  }[];
  total_calories_today: number;
  weekly_budget: number;
  weekly_spent: number;
  weekly_progress: DayProgress[];
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    apiFetch<DashboardData>("/dashboard")
      .then(setData)
      .catch(() => {
        setError("Could not connect to backend");
        toast("error", "Could not connect to backend");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-24 bg-white/5 rounded animate-pulse" />
            <div className="h-3 w-40 bg-white/5 rounded animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-400 text-sm">{error || "Failed to load"}</p>
          <p className="text-foreground/40 text-xs mt-2">
            Make sure the backend is running on port 8001
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <p className="text-xs text-foreground/50 mt-0.5">
            Kitchen operations overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          {data.active_monitoring && (
            <Badge variant="success">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5 inline-block" />
              Active Monitoring
            </Badge>
          )}
          {data.pending_approvals_count > 0 && (
            <Badge variant="accent">
              {data.pending_approvals_count} pending
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader
            title="Today's Meals"
            subtitle="Your meal schedule for today"
          />
          <MealTimeline meals={data.today_meals} />
        </Card>

        <Card>
          <CardHeader
            title="Inventory Alerts"
            subtitle="Items running low"
            action={
              <a
                href="/inventory"
                className="text-accent text-xs hover:underline flex items-center gap-1"
              >
                View all <ExternalLink size={12} />
              </a>
            }
          />
          <InventoryAlertCard alerts={data.inventory_alerts} />
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader title="Daily Calories" subtitle="Today's total" />
          <DailyCaloriesCard total={data.total_calories_today} />
        </Card>
        <Card>
          <CardHeader title="Budget Remaining" subtitle="Weekly food budget" />
          <BudgetRemainingCard
            budget={data.weekly_budget}
            spent={data.weekly_spent}
          />
        </Card>
        <Card>
          <CardHeader
            title="Pending Approvals"
            subtitle={`${data.pending_approvals_count} awaiting review`}
          />
          <PendingApprovalsCard approvals={data.pending_approvals} />
        </Card>
        <Card>
          <CardHeader title="Weekly Progress" subtitle="Meal plan overview" />
          <WeeklyProgressCard progress={data.weekly_progress} />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Quick Actions"
          subtitle="Common tasks"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <a
            href="/planner"
            className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <Calendar size={22} className="text-foreground/60" />
            <span className="text-xs font-medium">Generate Plan</span>
          </a>
          <a
            href="/inventory"
            className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <Package size={22} className="text-foreground/60" />
            <span className="text-xs font-medium">Update Stock</span>
          </a>
          <a
            href="/approvals"
            className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <ThumbsUp size={22} className="text-foreground/60" />
            <span className="text-xs font-medium">Approve Orders</span>
          </a>
          <button
            onClick={() => {
              toast("info", "Generating meal plan...");
              apiFetch("/generate-plan", {
                method: "POST",
                body: JSON.stringify({ preferences: "balanced, vegetarian" }),
              })
                .then(() => { window.location.href = "/planner"; })
                .catch(() => { toast("error", "Failed to generate plan"); });
            }}
            className="flex flex-col items-center gap-2 p-4 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors border border-accent/20"
          >
            <Activity size={24} className="text-accent" />
            <span className="text-xs font-medium text-accent">AI Generate</span>
          </button>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Demo Scenario"
          subtitle="End-to-end flow guide"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Package, label: "Milk is low (1L)", desc: "Stockout predicted tomorrow", color: "text-red-400" },
            { icon: Calendar, label: "Generate meal plan", desc: "AI creates weekly menu", color: "text-accent" },
            { icon: ShoppingCart, label: "Instamart cart", desc: "Missing ingredients added", color: "text-blue-400" },
            { icon: ThumbsUp, label: "Approve & execute", desc: "Mock MCP processes order", color: "text-green-400" },
          ].map(({ icon: Icon, label, desc, color }, i) => (
            <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5 text-center">
              <Icon size={20} className={color} />
              <div>
                <p className="text-xs font-medium">{label}</p>
                <p className="text-[11px] text-foreground/50 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
