"""
Swasthara AI — Application Configuration
Reads settings from environment variables / .env file
"""

from functools import lru_cache
from pathlib import Path
from typing import List
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Global monorepo-root .env (absolute path — works from any cwd):
# services/ai-engine/app/config.py -> parents[3] is the repo root.
# In a flattened package tree where parents[3] doesn't exist, fall back to
# the package root's .env; pydantic-settings silently skips env files that
# don't exist, so on Lambda (no file there) the platform env vars supply
# all config.
_parents = Path(__file__).resolve().parents
ROOT_ENV_FILE = (_parents[3] if len(_parents) > 3 else _parents[1]) / ".env"


def _normalize_pg_url(url: str, driver: str) -> str:
    """Turn a raw Neon postgresql:// string into the driver-specific form.

    Neon console gives: postgresql://u:p@host/db?sslmode=require&channel_binding=require
    - asyncpg:  postgresql+asyncpg://... ?ssl=require  (no channel_binding, no sslmode)
    - psycopg2: postgresql+psycopg2://... ?sslmode=require (keep channel_binding)
    """
    if not url:
        return url
    parsed = urlparse(url)
    query = dict(parse_qsl(parsed.query))
    if driver == "asyncpg":
        query.pop("channel_binding", None)
        if "sslmode" in query:
            query["ssl"] = query.pop("sslmode")
    scheme = f"postgresql+{driver}"
    return urlunparse(parsed._replace(scheme=scheme, query=urlencode(query)))


class Settings(BaseSettings):
    # ─── Application ──────────────────────────────────────────────────────────
    app_name: str = "Swasthara AI"
    app_version: str = "1.0.0"
    debug: bool = False
    # Docs are exposed when DOCS_ENABLED=true OR debug=true (dev convenience);
    # in production (debug=false, docs_enabled unset) both stay off.
    docs_enabled: bool = False
    # SQLAlchemy echo logging. Kept separate from `debug`: echoing every query
    # (with emoji chat content) floods Windows cp1252 consoles and slows the
    # API. Enable explicitly only while debugging SQL.
    sql_echo: bool = False
    db_ping_timeout_seconds: float = 8.0

    # ─── Database (Neon PostgreSQL) ────────────────────────────────────────────
    # Format: postgresql+asyncpg://user:password@ep-xxx.region.aws.neon.tech/neondb?ssl=require
    database_url: str = ""
    # Sync URL (for Alembic migrations — uses psycopg2, not asyncpg)
    database_url_sync: str = ""

    # ─── Integration (Next.js Dashboard) ──────────────────────────────────────
    external_backend_base_url: str = "http://localhost:3000"
    # Optional internal URL override (e.g. VPC/private endpoint). When unset,
    # get_backend_base_url() falls back to external_backend_base_url.
    internal_backend_base_url: str = ""
    swasthara_api_secret: str


    # ─── JWT Auth ─────────────────────────────────────────────────────────────
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    # ─── CORS ─────────────────────────────────────────────────────────────────
    # Comma-separated list of allowed origins.
    # Example: "http://localhost:3000,https://app.swasthara.ai"
    allowed_origins: str = "http://localhost:3000,http://localhost:8000,http://127.0.0.1:8000"

    # ─── Rate Limiting ────────────────────────────────────────────────────────
    rate_limit_per_minute: int = 100
    auth_rate_limit_per_minute: int = 10
    ambulance_rate_per_km: float = 50.0

    @field_validator("database_url", mode="before")
    @classmethod
    def _async_pg_url(cls, v):
        return _normalize_pg_url(v, "asyncpg") if isinstance(v, str) else v

    @field_validator("database_url_sync", mode="before")
    @classmethod
    def _sync_pg_url(cls, v):
        return _normalize_pg_url(v, "psycopg2") if isinstance(v, str) else v

    model_config = SettingsConfigDict(
        env_file=(str(ROOT_ENV_FILE), ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    def get_allowed_origins(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    def get_backend_base_url(self) -> str:
        """Return the base URL for server-to-server calls to hospital_terminal."""
        return (self.internal_backend_base_url or self.external_backend_base_url).strip().rstrip("/")


@lru_cache()
def get_settings() -> Settings:
    return Settings()


# Module-level singleton for convenience
settings = get_settings()
