import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    # App
    APP_NAME: str = "GrainPOV API"
    DEBUG: bool = True
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")

    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_HOURS: int = 72

    # Database (Phase 2: PostgreSQL)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./grainpov.db")

    # Storage
    STORAGE_BACKEND: str = os.getenv("STORAGE_BACKEND", "local")  # "local", "s3", "r2"
    S3_BUCKET: str = os.getenv("S3_BUCKET", "grainpov-images")
    S3_REGION: str = os.getenv("S3_REGION", "us-east-1")
    LOCAL_STORAGE_PATH: str = os.getenv("LOCAL_STORAGE_PATH", "./uploads")

    # AI Processing
    REPLICATE_API_TOKEN: str = os.getenv("REPLICATE_API_TOKEN", "")
    USE_LOCAL_PROCESSING: bool = os.getenv("USE_LOCAL_PROCESSING", "true").lower() == "true"
    MAX_IMAGE_SIZE: int = 1024  # Max dimension in pixels
    PROCESSING_QUALITY: int = 90  # JPEG quality

    # Rate Limiting
    FREE_DAILY_LIMIT: int = 5
    PRO_DAILY_LIMIT: int = 1000

    # CORS
    CORS_ORIGINS: list[str] = ["*"]

    class Config:
        env_file = ".env"


settings = Settings()
