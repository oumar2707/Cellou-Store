import os
from typing import List, Optional
from pydantic import AnyHttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "AOD Mobile Connect & Tech"
    
    # SECURITY
    SECRET_KEY: str = "supersecret_default_key_change_me_in_production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8  # 8 days
    
    # DATABASE
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_DB: str = "aod_mct_db"
    POSTGRES_PORT: str = "5432"
    DATABASE_URL: Optional[str] = None

    @property
    def sync_database_url(self) -> str:
        if self.DATABASE_URL:
            return self.DATABASE_URL
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    # BACKEND CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost",
        "http://127.0.0.1",
    ]

    # CONTACT & INTEGRATIONS
    RECAPTCHA_SECRET: Optional[str] = None
    RESEND_API_KEY: Optional[str] = None
    EMAILS_FROM_EMAIL: str = "no-reply@aodmobileconnect.com"
    
    # CLOUDINARY
    CLOUDINARY_CLOUD_NAME: Optional[str] = None
    CLOUDINARY_API_KEY: Optional[str] = None
    CLOUDINARY_API_SECRET: Optional[str] = None

    # BUSINESS DEFAULTS
    DEFAULT_WHATSAPP: str = "+224621000000"
    DEFAULT_PHONE: str = "+224621000000"
    DEFAULT_EMAIL: str = "contact@aodmobileconnect.com"
    DEFAULT_CITY: str = "Conakry"
    DEFAULT_ADDRESS: str = "Dixinn, Conakry, Guinée"
    DEFAULT_HOURS: str = "Lundi - Samedi: 8h30 - 19h00"
    DEFAULT_CURRENCY: str = "GNF"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
