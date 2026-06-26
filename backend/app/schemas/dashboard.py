from datetime import date, datetime
from uuid import UUID
from pydantic import BaseModel


class MealSlotSummary(BaseModel):
    id: UUID
    day: date
    meal_type: str
    dish_name: str
    calories: int | None = None

    model_config = {"from_attributes": True}


class InventoryAlert(BaseModel):
    id: UUID
    item_name: str
    quantity: int
    unit: str
    stock_percentage: float
    days_until_depletion: int | None = None
    is_low: bool

    model_config = {"from_attributes": True}


class PendingApprovalSummary(BaseModel):
    id: UUID
    order_type: str
    total_amount: float | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DayProgress(BaseModel):
    day: date
    day_name: str
    meals_count: int


class DashboardResponse(BaseModel):
    active_monitoring: bool = True
    pending_approvals_count: int = 0
    pending_approvals: list[PendingApprovalSummary] = []
    today_meals: list[MealSlotSummary] = []
    inventory_alerts: list[InventoryAlert] = []
    total_calories_today: int = 0
    weekly_budget: float = 0
    weekly_spent: float = 0
    weekly_progress: list[DayProgress] = []
