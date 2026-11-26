from typing import Annotated, List, Optional
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

_INSECURE_SECRET = "dev_only_insecure_secret_key_change_me"
_LOCAL_HOSTS = {"localhost", "127.0.0.1", "db", ""}


def normalize_database_url(url: str) -> str:
    """
    Rend une URL PostgreSQL utilisable par SQLAlchemy + psycopg 3 :
    - « postgres:// » (format Heroku/Render) -> « postgresql+psycopg:// »
    - SSL obligatoire (sslmode=require) pour toute base distante, comme Neon.
    """
    from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    elif not url.startswith("postgresql+"):
        return url  # autre base (ex. SQLite) : inchangée

    parts = urlsplit(url)
    query = dict(parse_qsl(parts.query))
    if (parts.hostname or "") not in _LOCAL_HOSTS and "sslmode" not in query:
        query["sslmode"] = "require"
    return urlunsplit(parts._replace(query=urlencode(query)))


class Settings(BaseSettings):
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Cellou Store"
    STORE_SLOGAN: str = "Achetez • Profitez • Restez Connecté !"

    # "development" ou "production"
    ENVIRONMENT: str = "development"

    # SECURITY
    SECRET_KEY: str = _INSECURE_SECRET
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 heures
    PASSWORD_RESET_EXPIRE_HOURS: int = 2
    EMAIL_VERIFY_EXPIRE_HOURS: int = 48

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
            return normalize_database_url(self.DATABASE_URL)
        return f"postgresql+psycopg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    # PUBLIC URLS
    # URL publique du site (liens dans les e-mails)
    FRONTEND_URL: str = "http://localhost:3000"
    # URL publique de l'API (URLs des fichiers téléversés)
    BACKEND_PUBLIC_URL: str = "http://localhost:8000"

    # BACKEND CORS (liste séparée par des virgules dans le .env)
    # NoDecode : la valeur « a,b,c » du .env est découpée par le validateur ci-dessous
    BACKEND_CORS_ORIGINS: Annotated[List[str], NoDecode] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost",
    ]

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def _split_origins(cls, v):
        if isinstance(v, str):
            text = v.strip()
            if text.startswith("["):
                import json
                return json.loads(text)
            return [o.strip().rstrip("/") for o in text.split(",") if o.strip()]
        return v

    # UPLOADS
    MAX_UPLOAD_SIZE_MB: int = 5

    # CONTACT & INTEGRATIONS
    RECAPTCHA_SECRET: Optional[str] = None
    RESEND_API_KEY: Optional[str] = None
    EMAILS_FROM_EMAIL: str = "Cellou Store <no-reply@celloustore.com>"

    # CLOUDINARY
    CLOUDINARY_CLOUD_NAME: Optional[str] = None
    CLOUDINARY_API_KEY: Optional[str] = None
    CLOUDINARY_API_SECRET: Optional[str] = None

    # BUSINESS DEFAULTS
    DEFAULT_WHATSAPP: str = "+224629195203"
    DEFAULT_TELEGRAM: str = "+224629195203"
    DEFAULT_PHONE: str = "+224 629 19 52 03"
    DEFAULT_PHONE_SECONDARY: str = "+224 622 37 33 31"
    DEFAULT_EMAIL: str = "dialoalphoumar021@gmail.com"

    DEFAULT_CITY: str = "Labé"
    DEFAULT_ADDRESS: str = "Marché Central, en face d'OraBank, Labé, Guinée"
    DEFAULT_HOURS: str = "Ouvert 7j/7"
    DEFAULT_CURRENCY: str = "GNF"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.lower() == "production"

    @model_validator(mode="after")
    def _check_production_secrets(self):
        if self.is_production:
            if self.SECRET_KEY == _INSECURE_SECRET or len(self.SECRET_KEY) < 32:
                raise ValueError(
                    "SECRET_KEY doit être défini (au moins 32 caractères aléatoires) en production. "
                    "Générez-en un avec : python -c \"import secrets; print(secrets.token_urlsafe(48))\""
                )
            if self.POSTGRES_PASSWORD == "postgres" and not self.DATABASE_URL:
                raise ValueError("POSTGRES_PASSWORD par défaut interdit en production.")
        return self


settings = Settings()
