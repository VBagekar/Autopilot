import sys

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./autopilot.db"
    gemini_api_key: str = "demo-key"
    gemini_model: str = "gemini-2.5-pro"
    debug: bool = True

    class Config:
        env_file = ".env"


settings = Settings()

if "postgresql" in settings.database_url and sys.platform == "win32":
    settings.database_url = settings.database_url.replace(
        "postgresql://", "postgresql+psycopg2://"
    )
