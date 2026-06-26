from datetime import datetime
from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel


class InventoryItem(BaseModel):
    id: UUID
    item_name: str
    quantity: int
    unit: str
    max_capacity: int
    daily_consumption: Decimal
    stock_percentage: float
    days_until_depletion: int | None = None
    is_low: bool
    last_restocked: datetime | None = None

    model_config = {"from_attributes": True}


class InventoryResponse(BaseModel):
    items: list[InventoryItem] = []


class UpdateInventoryRequest(BaseModel):
    item_id: UUID
    quantity: int


class UpdateInventoryResponse(BaseModel):
    success: bool
    message: str
