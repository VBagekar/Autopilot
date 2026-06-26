from datetime import date, datetime
from uuid import UUID
from pydantic import BaseModel


class MealSlotData(BaseModel):
    id: UUID
    day: date
    meal_type: str
    dish_name: str
    calories: int | None = None
    protein_g: int | None = None
    carbs_g: int | None = None
    fat_g: int | None = None

    model_config = {"from_attributes": True}


class MealPlanResponse(BaseModel):
    id: UUID
    week_start: date
    week_end: date
    slots: list[MealSlotData] = []

    model_config = {"from_attributes": True}


class GeneratePlanRequest(BaseModel):
    preferences: str = "balanced, vegetarian"


class GeneratePlanResponse(BaseModel):
    plan_id: UUID
    message: str
