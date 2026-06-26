from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, MealPlan, MealSlot, Inventory
from app.schemas.meal_plan import (
    MealPlanResponse,
    MealSlotData,
    GeneratePlanRequest,
    GeneratePlanResponse,
)
from app.services.gemini import gemini_service

router = APIRouter()


@router.get("/meals/latest", response_model=MealPlanResponse | None)
def get_latest_plan(db: Session = Depends(get_db)):
    user = db.query(User).first()
    if not user:
        return None

    plan = (
        db.query(MealPlan)
        .filter(MealPlan.user_id == user.id)
        .order_by(MealPlan.created_at.desc())
        .first()
    )
    if not plan:
        return None

    return MealPlanResponse(
        id=plan.id,
        week_start=plan.week_start,
        week_end=plan.week_end,
        slots=[
            MealSlotData(
                id=s.id,
                day=s.day,
                meal_type=s.meal_type,
                dish_name=s.dish_name,
                calories=s.calories,
                protein_g=s.protein_g,
                carbs_g=s.carbs_g,
                fat_g=s.fat_g,
            )
            for s in plan.slots
        ],
    )


@router.get("/meals/plan/{plan_id}", response_model=MealPlanResponse)
def get_meal_plan(plan_id: str, db: Session = Depends(get_db)):
    from uuid import UUID

    plan = db.query(MealPlan).filter(MealPlan.id == UUID(plan_id)).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Meal plan not found")

    return MealPlanResponse(
        id=plan.id,
        week_start=plan.week_start,
        week_end=plan.week_end,
        slots=[
            MealSlotData(
                id=s.id,
                day=s.day,
                meal_type=s.meal_type,
                dish_name=s.dish_name,
                calories=s.calories,
                protein_g=s.protein_g,
                carbs_g=s.carbs_g,
                fat_g=s.fat_g,
            )
            for s in plan.slots
        ],
    )


@router.post("/generate-plan", response_model=GeneratePlanResponse)
def generate_meal_plan(req: GeneratePlanRequest, db: Session = Depends(get_db)):
    user = db.query(User).first()
    if not user:
        raise HTTPException(status_code=400, detail="No user found. Run seed data first.")

    data = gemini_service.generate_meal_plan(req.preferences)

    from datetime import date, timedelta

    today = date.today()
    week_start = today
    week_end = today + timedelta(days=6)

    plan = MealPlan(
        user_id=user.id, week_start=week_start, week_end=week_end, generated_by="gemini"
    )
    db.add(plan)
    db.flush()

    from datetime import date as date_type

    for meal in data.get("meals", []):
        day_val = meal.get("day", today)
        if isinstance(day_val, str):
            day_val = date_type.fromisoformat(day_val)
        slot = MealSlot(
            meal_plan_id=plan.id,
            day=day_val,
            meal_type=meal.get("meal_type", "breakfast"),
            dish_name=meal.get("dish_name", "Unknown"),
            calories=meal.get("calories"),
            protein_g=meal.get("protein_g"),
            carbs_g=meal.get("carbs_g"),
            fat_g=meal.get("fat_g"),
        )
        db.add(slot)

    inventory_items = db.query(Inventory).filter(Inventory.user_id == user.id).all()
    inv_data = [
        {
            "item_name": i.item_name,
            "quantity": i.quantity,
            "is_low": i.is_low,
        }
        for i in inventory_items
    ]
    grocery_list = gemini_service.generate_grocery_list(data, inv_data)

    if grocery_list:
        from app.models import Order

        order = Order(
            user_id=user.id,
            order_type="instamart",
            status="pending",
            items={"items": grocery_list},
        )
        db.add(order)

    db.commit()
    db.refresh(plan)

    return GeneratePlanResponse(
        plan_id=plan.id,
        message=f"Weekly meal plan generated. {len(data.get('meals', []))} meals created.",
    )
