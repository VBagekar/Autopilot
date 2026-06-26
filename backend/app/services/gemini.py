import json
import random
from datetime import date, timedelta

from app.config import settings


class GeminiService:
    _sample_meals = {
        "breakfast": [
            "Oats with Berries",
            "Scrambled Eggs on Toast",
            "Smoothie Bowl",
            "Poha with Peanuts",
            "Idli with Sambar",
        ],
        "lunch": [
            "Dal Rice with Salad",
            "Paneer Butter Masala with Naan",
            "Quinoa Buddha Bowl",
            "Veg Thali",
            "Mushroom Risotto",
        ],
        "dinner": [
            "Grilled Paneer with Vegetables",
            "Dal Khichdi with Raita",
            "Stir Fry Noodles",
            "Soup with Garlic Bread",
            "Veg Biryani with Raita",
        ],
        "snack": [
            "Mixed Nuts",
            "Fruit Bowl",
            "Protein Shake",
            "Hummus with Veggie Sticks",
            "Roasted Makhana",
        ],
    }

    def _get_gemini_response(self, prompt: str) -> str:
        try:
            if settings.gemini_api_key and settings.gemini_api_key != "demo-key":
                from google import genai

                client = genai.Client(api_key=settings.gemini_api_key)
                response = client.models.generate_content(
                    model=settings.gemini_model, contents=prompt
                )
                return response.text
            else:
                return ""
        except Exception:
            return ""

    def generate_meal_plan(self, preferences: str = "balanced, vegetarian") -> dict:
        prompt = f"""Generate a 7-day meal plan with preferences: {preferences}.
Return a JSON object with key "meals" which is a list of 28 items (4 per day: breakfast, lunch, dinner, snack).
Each item must have: day (YYYY-MM-DD starting from today), meal_type, dish_name, calories, protein_g, carbs_g, fat_g.
Use realistic Indian and continental dishes. Return ONLY valid JSON."""

        gemini_output = self._get_gemini_response(prompt)

        if gemini_output:
            try:
                clean = gemini_output.strip()
                if clean.startswith("```json"):
                    clean = clean[7:]
                if clean.endswith("```"):
                    clean = clean[:-3]
                data = json.loads(clean.strip())
                if "meals" in data and len(data["meals"]) >= 7:
                    return data
            except (json.JSONDecodeError, KeyError, TypeError):
                pass

        return self._generate_fallback_plan()

    def _generate_fallback_plan(self) -> dict:
        meals = []
        today = date.today()
        for day_offset in range(7):
            day = today + timedelta(days=day_offset)
            for meal_type in ["breakfast", "lunch", "dinner", "snack"]:
                dish = random.choice(self._sample_meals[meal_type])
                calories_map = {
                    "breakfast": 350,
                    "lunch": 600,
                    "dinner": 500,
                    "snack": 200,
                }
                meals.append(
                    {
                        "day": day.isoformat(),
                        "meal_type": meal_type,
                        "dish_name": dish,
                        "calories": calories_map[meal_type]
                        + random.randint(-50, 50),
                        "protein_g": random.randint(10, 30),
                        "carbs_g": random.randint(30, 60),
                        "fat_g": random.randint(10, 25),
                    }
                )
        return {"meals": meals}

    def generate_grocery_list(
        self, meal_plan: dict, inventory: list[dict]
    ) -> list[dict]:
        prompt = f"""Given this meal plan: {json.dumps(meal_plan)}
And current inventory: {json.dumps(inventory)}
Generate a list of missing ingredients needed for the meals.
Return JSON with key "items" which is a list of objects with "name" and "qty" (integer).
Return ONLY valid JSON."""

        gemini_output = self._get_gemini_response(prompt)

        if gemini_output:
            try:
                clean = gemini_output.strip()
                if clean.startswith("```json"):
                    clean = clean[7:]
                if clean.endswith("```"):
                    clean = clean[:-3]
                data = json.loads(clean.strip())
                if "items" in data:
                    return data["items"]
            except (json.JSONDecodeError, KeyError, TypeError):
                pass

        return self._generate_fallback_grocery(inventory)

    def _generate_fallback_grocery(self, inventory: list[dict]) -> list[dict]:
        low_items = [item for item in inventory if item.get("is_low", False)]
        result = []
        for item in low_items:
            result.append({"name": item["item_name"], "qty": max(1, 3 - item["quantity"])})
        if not result:
            result = [{"name": "Milk", "qty": 2}, {"name": "Eggs", "qty": 1}]
        return result

    def suggest_alternative_meal(self, meal_plan: dict) -> dict:
        prompt = f"""Given this meal plan: {json.dumps(meal_plan)}
Suggest an alternative dish for one meal slot.
Return JSON with keys: meal_type, dish_name, calories, protein_g, carbs_g, fat_g.
Return ONLY valid JSON."""

        gemini_output = self._get_gemini_response(prompt)

        if gemini_output:
            try:
                clean = gemini_output.strip()
                if clean.startswith("```json"):
                    clean = clean[7:]
                if clean.endswith("```"):
                    clean = clean[:-3]
                data = json.loads(clean.strip())
                if "dish_name" in data:
                    return data
            except (json.JSONDecodeError, KeyError, TypeError):
                pass

        meal_type = random.choice(list(self._sample_meals.keys()))
        return {
            "meal_type": meal_type,
            "dish_name": random.choice(self._sample_meals[meal_type]),
            "calories": 400,
            "protein_g": 20,
            "carbs_g": 45,
            "fat_g": 15,
        }


gemini_service = GeminiService()
