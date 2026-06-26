"""Seed the database with demo data for the AutoPilot Kitchen MVP."""

import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.database import engine, SessionLocal, Base
from app.models import User, Inventory, Order

Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()
    try:
        existing = db.query(User).first()
        if existing:
            print("Database already seeded. Skipping.")
            return

        user = User(name="Demo User", email="demo@autopilot.kitchen")
        db.add(user)
        db.flush()

        inventory_items = [
            Inventory(
                user_id=user.id,
                item_name="Milk",
                quantity=1,
                unit="L",
                max_capacity=6,
                daily_consumption=1.5,
            ),
            Inventory(
                user_id=user.id,
                item_name="Eggs",
                quantity=6,
                unit="units",
                max_capacity=12,
                daily_consumption=2,
            ),
            Inventory(
                user_id=user.id,
                item_name="Bread",
                quantity=1,
                unit="pack",
                max_capacity=4,
                daily_consumption=1,
            ),
            Inventory(
                user_id=user.id,
                item_name="Oats",
                quantity=3,
                unit="kg",
                max_capacity=5,
                daily_consumption=0.3,
            ),
            Inventory(
                user_id=user.id,
                item_name="Paneer",
                quantity=2,
                unit="250g",
                max_capacity=6,
                daily_consumption=1,
            ),
        ]
        for item in inventory_items:
            db.add(item)
        db.flush()

        order = Order(
            user_id=user.id,
            order_type="instamart",
            status="pending",
            items={
                "items": [
                    {"name": "Milk", "qty": 2},
                    {"name": "Eggs", "qty": 1},
                ]
            },
        )
        db.add(order)
        db.commit()

        print("Seed data created successfully!")
        print(f"  User: {user.name} ({user.email})")
        print(f"  Inventory items: {len(inventory_items)}")
        print(f"  Pending orders: 1 (Milk x2, Eggs x1)")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
