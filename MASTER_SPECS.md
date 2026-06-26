# AutoPilot Kitchen - MASTER_SPEC

## Project Summary

AutoPilot Kitchen is an AI-powered food operations platform built for Swiggy Builders Club.

Instead of helping users order food, the system proactively manages kitchen operations:

* Predict pantry stockouts
* Generate meal plans
* Build grocery replenishment carts
* Schedule food orders
* Request user approvals
* Execute transactions through a Mock Swiggy MCP layer

The MVP demonstrates the transition from reactive food ordering to autonomous food operations.

---

# MVP Goal

Demonstrate this flow:

1. User opens dashboard
2. System predicts milk stockout
3. User generates weekly meal plan
4. Gemini creates meal schedule
5. Missing ingredients become Instamart cart
6. Approval card is generated
7. User approves
8. Mock Swiggy MCP executes order
9. Execution logs appear in UI

This is the complete demo journey.

---

# Tech Stack

Frontend

* Next.js 15
* TypeScript
* Tailwind CSS
* shadcn/ui

Backend

* FastAPI
* Python
* PostgreSQL
* SQLAlchemy
* Pydantic

AI

* Gemini 2.5 Pro
* Structured JSON Outputs

Infrastructure

* Docker
* Docker Compose

---

# Pages

## Dashboard

Route:

/

Features:

* Daily meal timeline
* Inventory alerts
* Active monitoring badge
* Pending approvals count
* Stockout warnings

API:

GET /api/v1/dashboard

---

## Weekly Planner

Route:

/planner

Features:

* 7-day meal grid
* Regenerate week
* Quick swap meals
* Macro summary

APIs:

GET /api/v1/meals/plan/{plan_id}

POST /api/v1/generate-plan

---

## Approval Center

Route:

/approvals

Features:

* Swipe-to-approve cards
* Food approvals
* Instamart approvals
* Execution terminal logs

APIs:

GET /api/v1/approvals

POST /api/v1/approve-order

---

## Inventory

Route:

/inventory

Features:

* Pantry ledger
* Stock percentages
* Consumption velocity
* Depletion forecasts
* Manual reconciliation

APIs:

GET /api/v1/inventory

POST /api/v1/inventory/update

---

# Database

Core Tables

users

inventory

meal_plans

meal_slots

orders

Required relationships:

User -> Inventory
User -> MealPlans
MealPlan -> MealSlots
User -> Orders

---

# API Endpoints

GET /api/v1/dashboard

POST /api/v1/generate-plan

GET /api/v1/inventory

POST /api/v1/inventory/update

GET /api/v1/approvals

POST /api/v1/approve-order

Use the schemas defined in the API contract documentation.

---

# Gemini Responsibilities

Gemini generates:

* Meal plans
* Grocery replenishment lists
* Alternative meals
* Inventory-aware recommendations

Requirements:

* Structured JSON output
* Schema validation
* Retry on invalid output
* Deterministic responses

---

# Mock Swiggy MCP

Required Tools:

search_restaurants

get_menu

create_food_order

create_instamart_cart

place_instamart_order

get_order_status

The mock layer should behave like a future real Swiggy MCP integration.

No real Swiggy credentials required.

---

# Demo Dataset

Use:

Milk
Eggs
Bread
Oats
Paneer

Primary scenario:

Milk inventory is low.

Prediction:

Out tomorrow morning.

System creates Instamart replenishment cart.

User approves.

Mock MCP executes.

Return transaction:

IM-TX-99821

ETA:

15 minutes

---

# UI Style

Dark Theme

Inspired by:

* Linear
* Notion
* Apple

Colors:

Background:
#121417

Cards:
#1A1D21

Accent:
Swiggy Orange

Typography:

Inter

Design Goals:

* Premium
* Minimal
* Fast
* High information density

---

# Success Criteria

A judge should be able to:

1. Open dashboard
2. Observe stockout prediction
3. Generate meal plan
4. Review grocery cart
5. Approve transaction
6. Observe MCP execution
7. Understand future Swiggy MCP integration

The application must be runnable locally and demo-ready.
