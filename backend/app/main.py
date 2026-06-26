from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from app.database import engine, Base
from app.api.v1 import dashboard, inventory, planner, approvals

app = FastAPI(title="AutoPilot Kitchen API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(inventory.router, prefix="/api/v1")
app.include_router(planner.router, prefix="/api/v1")
app.include_router(approvals.router, prefix="/api/v1")


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    _run_migrations()


def _run_migrations():
    inspector = inspect(engine)
    columns = [c["name"] for c in inspector.get_columns("users")]
    if "weekly_budget" not in columns:
        with engine.begin() as conn:
            conn.execute(
                text("ALTER TABLE users ADD COLUMN weekly_budget FLOAT NOT NULL DEFAULT 3000.0")
            )


@app.get("/health")
def health():
    return {"status": "ok", "service": "autopilot-kitchen"}
