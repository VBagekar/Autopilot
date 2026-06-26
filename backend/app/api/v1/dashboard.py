from datetime import date, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func as sqlfunc

from app.database import get_db
from app.models import User, MealPlan, MealSlot, Inventory, Order
from app.schemas.dashboard import (
    DashboardResponse,
    MealSlotSummary,
    InventoryAlert,
    PendingApprovalSummary,
    DayProgress,
)

router = APIRouter()


def _week_range(d: date) -> tuple[date, date]:
    start = d - timedelta(days=d.weekday())
    return start, start + timedelta(days=6)


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    user = db.query(User).first()
    if not user:
        return DashboardResponse()

    today = date.today()

    # --- Today's meals ---
    today_meals = []
    meal_plan = (
        db.query(MealPlan)
        .filter(MealPlan.user_id == user.id)
        .order_by(MealPlan.created_at.desc())
        .first()
    )
    if meal_plan:
        slots = (
            db.query(MealSlot)
            .filter(
                MealSlot.meal_plan_id == meal_plan.id, MealSlot.day == today
            )
            .all()
        )
        today_meals = [
            MealSlotSummary(
                id=s.id,
                day=s.day,
                meal_type=s.meal_type,
                dish_name=s.dish_name,
                calories=s.calories,
            )
            for s in slots
        ]

    total_calories_today = sum(m.calories or 0 for m in today_meals)

    # --- Weekly progress ---
    weekly_progress = []
    if meal_plan:
        day_counts = (
            db.query(MealSlot.day, sqlfunc.count(MealSlot.id))
            .filter(MealSlot.meal_plan_id == meal_plan.id)
            .group_by(MealSlot.day)
            .order_by(MealSlot.day)
            .all()
        )
        day_names = [
            "Monday", "Tuesday", "Wednesday", "Thursday",
            "Friday", "Saturday", "Sunday",
        ]
        for day_val, count in day_counts:
            weekly_progress.append(
                DayProgress(
                    day=day_val,
                    day_name=day_names[day_val.weekday()],
                    meals_count=count,
                )
            )

    # --- Inventory alerts ---
    inventory_items = (
        db.query(Inventory).filter(Inventory.user_id == user.id).all()
    )
    alerts = [
        InventoryAlert(
            id=item.id,
            item_name=item.item_name,
            quantity=item.quantity,
            unit=item.unit,
            stock_percentage=item.stock_percentage,
            days_until_depletion=item.days_until_depletion,
            is_low=item.is_low,
        )
        for item in inventory_items
        if item.is_low
    ]

    # --- Pending approvals ---
    pending_orders = (
        db.query(Order)
        .filter(Order.user_id == user.id, Order.status == "pending")
        .order_by(Order.created_at.desc())
        .all()
    )
    pending_approvals = [
        PendingApprovalSummary(
            id=o.id,
            order_type=o.order_type,
            total_amount=o.total_amount,
            created_at=o.created_at,
        )
        for o in pending_orders
    ]

    # --- Budget ---
    week_start, week_end = _week_range(today)
    weekly_spent = (
        db.query(sqlfunc.coalesce(sqlfunc.sum(Order.total_amount), 0))
        .filter(
            Order.user_id == user.id,
            Order.status != "pending",
            Order.created_at >= week_start,
            Order.created_at <= week_end,
        )
        .scalar()
        or 0
    )

    return DashboardResponse(
        active_monitoring=True,
        pending_approvals_count=len(pending_orders),
        pending_approvals=pending_approvals,
        today_meals=today_meals,
        inventory_alerts=alerts,
        total_calories_today=total_calories_today,
        weekly_budget=user.weekly_budget,
        weekly_spent=weekly_spent,
        weekly_progress=weekly_progress,
    )
