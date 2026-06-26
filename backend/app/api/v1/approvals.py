from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Order
from app.schemas.approvals import (
    ApprovalItem,
    ApprovalsResponse,
    ApproveOrderRequest,
    ApproveOrderResponse,
)
from app.services.swiggy_mcp import swiggy_mcp

router = APIRouter()


@router.get("/approvals", response_model=ApprovalsResponse)
def get_approvals(db: Session = Depends(get_db)):
    user = db.query(User).first()
    if not user:
        return ApprovalsResponse()

    orders = db.query(Order).filter(Order.user_id == user.id).all()
    pending = []
    executed = []
    for o in orders:
        item = ApprovalItem(
            id=o.id,
            order_type=o.order_type,
            status=o.status,
            items=o.items,
            total_amount=o.total_amount,
            transaction_id=o.transaction_id,
            execution_log=o.execution_log,
            created_at=o.created_at,
        )
        if o.status == "pending":
            pending.append(item)
        else:
            executed.append(item)

    return ApprovalsResponse(pending=pending, executed=executed)


@router.post("/approve-order", response_model=ApproveOrderResponse)
def approve_order(req: ApproveOrderRequest, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != "pending":
        raise HTTPException(status_code=400, detail="Order already processed")

    log_lines = []
    log_lines.append(f"[{order.order_type.upper()}] Processing order...")

    if order.order_type == "instamart":
        cart = swiggy_mcp.create_instamart_cart(
            order.items.get("items", [])
        )
        log_lines.append(f"Cart created: {cart['cart_id']}")
        log_lines.append(f"Total: ₹{cart['total']}")
        log_lines.append(f"Items: {', '.join(i['name'] for i in cart['items'])}")

        result = swiggy_mcp.place_instamart_order(cart["cart_id"])
        tx_id = result["transaction_id"]
        log_lines.append(f"Order placed: {tx_id}")
        log_lines.append(f"ETA: {result['eta']}")
        log_lines.append(f"Status: {result['status']}")

        order.transaction_id = tx_id
        order.total_amount = float(cart["total"])

    elif order.order_type == "food":
        items = order.items.get("items", [])
        restaurant_id = order.items.get("restaurant_id", "rest-002")
        result = swiggy_mcp.create_food_order(
            restaurant_id=restaurant_id,
            items=items,
            delivery_address="AutoPilot Kitchen",
        )
        tx_id = result["order_id"]
        log_lines.append(f"Food order: {tx_id}")
        log_lines.append(f"Restaurant: {result['restaurant']}")
        log_lines.append(f"Total: ₹{result['total']}")
        log_lines.append(f"ETA: {result['eta']}")

        order.transaction_id = tx_id
        order.total_amount = float(result["total"])

    order.status = "approved"
    order.execution_log = "\n".join(log_lines)
    db.commit()

    return ApproveOrderResponse(
        success=True,
        message="Order approved and executed successfully",
        transaction_id=order.transaction_id,
        execution_log=order.execution_log,
    )
