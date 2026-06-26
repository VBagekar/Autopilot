from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Inventory
from app.schemas.inventory import (
    InventoryResponse,
    InventoryItem,
    UpdateInventoryRequest,
    UpdateInventoryResponse,
)

router = APIRouter()


@router.get("/inventory", response_model=InventoryResponse)
def get_inventory(db: Session = Depends(get_db)):
    user = db.query(User).first()
    if not user:
        return InventoryResponse()

    items = db.query(Inventory).filter(Inventory.user_id == user.id).all()
    return InventoryResponse(
        items=[
            InventoryItem(
                id=item.id,
                item_name=item.item_name,
                quantity=item.quantity,
                unit=item.unit,
                max_capacity=item.max_capacity,
                daily_consumption=item.daily_consumption,
                stock_percentage=item.stock_percentage,
                days_until_depletion=item.days_until_depletion,
                is_low=item.is_low,
                last_restocked=item.last_restocked,
            )
            for item in items
        ]
    )


@router.post("/inventory/update", response_model=UpdateInventoryResponse)
def update_inventory(req: UpdateInventoryRequest, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == req.item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    item.quantity = req.quantity
    from datetime import datetime, timezone

    item.last_restocked = datetime.now(timezone.utc)
    db.commit()
    return UpdateInventoryResponse(
        success=True, message=f"{item.item_name} updated to {req.quantity} {item.unit}"
    )
