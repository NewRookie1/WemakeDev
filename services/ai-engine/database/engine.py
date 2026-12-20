"""
SQLAlchemy async engine + session factory connected to Neon (PostgreSQL).

Engine creation is deferred to first use so importing this module does NOT
crash when DATABASE_URL hasn't been configured yet.
"""

from typing import AsyncGenerator, Optional
from sqlalchemy.ext.asyncio import AsyncSession, AsyncEngine, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.config import settings


# ─── Declarative Base ─────────────────────────────────────────────────────────
class Base(DeclarativeBase):
    pass


# ─── Lazy singletons ──────────────────────────────────────────────────────────
_engine: Optional[AsyncEngine] = None
_factory = None


def _get_engine() -> AsyncEngine:
    global _engine
    if _engine is None:
        if not settings.database_url:
            raise RuntimeError(
                "DATABASE_URL is not set. "
                "Copy .env.example → .env and fill in your Neon connection string."
            )
        # ssl=require is already in the URL (?ssl=require), no connect_args needed
        # Small pool for Neon serverless + 1 vCPU: avoids idle-connection
        # timeouts and pool exhaustion under burst load.
        _engine = create_async_engine(
            settings.database_url,
            # Never tie echo to `debug`: DEBUG=true in the root .env made every
            # query log twice (and crash on emoji under cp1252 consoles).
            echo=settings.sql_echo,
            connect_args={"timeout": 10},
            pool_size=2,
            max_overflow=3,
            pool_pre_ping=True,   # handles Neon's serverless cold-start reconnects
            pool_recycle=300,     # recycle conns before Neon idle timeout
        )
    return _engine


def _get_factory():
    global _factory
    if _factory is None:
        _factory = async_sessionmaker(
            bind=_get_engine(),
            class_=AsyncSession,
            expire_on_commit=False,
            autocommit=False,
            autoflush=False,
        )
    return _factory


# Used by main.py lifespan and seed.py — evaluated lazily
def get_async_engine() -> AsyncEngine:
    return _get_engine()

# Used by seed.py directly
AsyncSessionLocal = _get_factory


# ─── FastAPI Dependency ────────────────────────────────────────────────────────
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Yields a DB session per request; rolls back on error."""
    async with _get_factory()() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
