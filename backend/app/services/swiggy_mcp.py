import uuid
import random
from datetime import datetime, timedelta


class MockSwiggyMCP:
    _restaurants = [
        {
            "id": "rest-001",
            "name": "Punjab Dhaba",
            "rating": 4.5,
            "eta": "25-35 min",
        },
        {
            "id": "rest-002",
            "name": "Sattvik Kitchen",
            "rating": 4.7,
            "eta": "20-30 min",
        },
        {
            "id": "rest-003",
            "name": "Healthy Bowl",
            "rating": 4.3,
            "eta": "15-25 min",
        },
    ]

    _menus = {
        "rest-001": [
            {"name": "Paneer Butter Masala", "price": 280, "calories": 450},
            {"name": "Dal Makhani", "price": 220, "calories": 350},
            {"name": "Naan", "price": 40, "calories": 180},
        ],
        "rest-002": [
            {"name": "Veg Thali", "price": 350, "calories": 600},
            {"name": "Masala Dosa", "price": 120, "calories": 300},
            {"name": "Idli Sambar", "price": 90, "calories": 250},
        ],
        "rest-003": [
            {"name": "Quinoa Bowl", "price": 320, "calories": 420},
            {"name": "Smoothie Bowl", "price": 250, "calories": 280},
            {"name": "Greek Salad", "price": 280, "calories": 220},
        ],
    }

    _instamart_items = {
        "Milk": {"price": 65, "unit": "L"},
        "Eggs": {"price": 72, "unit": "dozen"},
        "Bread": {"price": 45, "unit": "pack"},
        "Oats": {"price": 120, "unit": "kg"},
        "Paneer": {"price": 95, "unit": "250g"},
    }

    def search_restaurants(self, query: str = "") -> list[dict]:
        if not query:
            return self._restaurants
        return [r for r in self._restaurants if query.lower() in r["name"].lower()]

    def get_menu(self, restaurant_id: str) -> list[dict]:
        return self._menus.get(restaurant_id, [])

    def create_food_order(
        self, restaurant_id: str, items: list[dict], delivery_address: str
    ) -> dict:
        order_id = f"FO-{uuid.uuid4().hex[:8].upper()}"
        restaurant = next(
            (r for r in self._restaurants if r["id"] == restaurant_id), None
        )
        total = sum(item.get("price", 0) * item.get("qty", 1) for item in items)
        return {
            "order_id": order_id,
            "restaurant": restaurant["name"] if restaurant else "Unknown",
            "items": items,
            "total": total,
            "status": "confirmed",
            "eta": restaurant["eta"] if restaurant else "30 min",
            "created_at": datetime.utcnow().isoformat(),
        }

    def create_instamart_cart(self, items: list[dict]) -> dict:
        cart_id = f"CART-{uuid.uuid4().hex[:8].upper()}"
        total = 0
        enriched = []
        for item in items:
            name = item.get("name", "")
            qty = item.get("qty", 1)
            price_data = self._instamart_items.get(name, {"price": 50, "unit": "pc"})
            price = price_data["price"]
            total += price * qty
            enriched.append(
                {
                    "name": name,
                    "qty": qty,
                    "price": price,
                    "unit": price_data["unit"],
                }
            )
        return {
            "cart_id": cart_id,
            "items": enriched,
            "total": total,
            "status": "created",
            "store": "Instamart Smart Store",
        }

    def place_instamart_order(self, cart_id: str) -> dict:
        tx_id = f"IM-TX-{random.randint(10000, 99999)}"
        return {
            "transaction_id": tx_id,
            "cart_id": cart_id,
            "status": "placed",
            "eta": "15 minutes",
            "estimated_delivery": (
                datetime.utcnow() + timedelta(minutes=15)
            ).isoformat(),
        }

    def get_order_status(self, order_id: str) -> dict:
        return {
            "order_id": order_id,
            "status": "in_transit",
            "eta": "12 minutes",
            "updated_at": datetime.utcnow().isoformat(),
        }


swiggy_mcp = MockSwiggyMCP()
