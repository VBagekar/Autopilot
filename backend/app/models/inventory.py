import uuid
from datetime import datetime, date
from decimal import Decimal

from sqlalchemy import String, Integer, Numeric, Date, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Inventory(Base):
    __tablename__ = "inventory"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False
    )
    item_name: Mapped[str] = mapped_column(String(255), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    unit: Mapped[str] = mapped_column(String(50), nullable=False, default="units")
    max_capacity: Mapped[int] = mapped_column(Integer, nullable=False, default=10)
    daily_consumption: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False, default=0.0
    )
    last_restocked: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    user = relationship("User", back_populates="inventory_items")

    @property
    def stock_percentage(self) -> float:
        return round((self.quantity / self.max_capacity) * 100, 1) if self.max_capacity > 0 else 0

    @property
    def days_until_depletion(self) -> int | None:
        if self.daily_consumption <= 0:
            return None
        return max(1, round(self.quantity / float(self.daily_consumption)))

    @property
    def is_low(self) -> bool:
        return self.stock_percentage <= 20
