from datetime import datetime
from uuid import UUID
from pydantic import BaseModel


class ApprovalItem(BaseModel):
    id: UUID
    order_type: str
    status: str
    items: dict
    total_amount: float | None = None
    transaction_id: str | None = None
    execution_log: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ApprovalsResponse(BaseModel):
    pending: list[ApprovalItem] = []
    executed: list[ApprovalItem] = []


class ApproveOrderRequest(BaseModel):
    order_id: UUID


class ApproveOrderResponse(BaseModel):
    success: bool
    message: str
    transaction_id: str | None = None
    execution_log: str | None = None
