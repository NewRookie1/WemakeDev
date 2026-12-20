"""
Swasthara AI Backend — FastAPI Application (Production)
Includes: Neon DB, JWT auth, rate limiting, security headers
"""

import asyncio
import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import ORJSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from uvicorn.middleware.proxy_headers import ProxyHeadersMiddleware
import uvicorn

import sys
from pathlib import Path

# Ensure parent directory (services/ai-engine/) is in sys.path for sibling imports
_root = str(Path(__file__).resolve().parent.parent)
if _root not in sys.path:
    sys.path.insert(0, _root)

# Windows consoles default to cp1252: emoji in log/chat content raised
# UnicodeEncodeError inside logging (traceback spam that looked like a crash).
# Force UTF-8 (replace, never raise) on both streams before anything logs.
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

from sqlalchemy import text

from app.config import settings
from middleware.security import SecurityHeadersMiddleware
from database.engine import get_async_engine
from database.models import Base

from api.chat import router as chat_router
from api.triage import router as triage_router
from api.facilities import router as facilities_router
from api.ambulance import router as ambulance_router
from api.registration import router as registration_router
from auth.router import router as auth_router
from core.integration import router as integration_router
from api.admin import router as admin_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Docs are on in dev (DEBUG=true in root .env) or when explicitly enabled.
DOCS_ENABLED = bool(settings.docs_enabled or settings.debug)


async def _ping_db(timeout: float) -> bool:
    """Bounded DB liveness check — returns False instead of hanging startup
    for a full driver connect timeout when Neon is unreachable."""
    async def _run() -> None:
        engine = get_async_engine()
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))

    try:
        await asyncio.wait_for(_run(), timeout=timeout)
        return True
    except Exception:
        return False

# ─── Rate Limiter ─────────────────────────────────────────────────────────────
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[f"{settings.rate_limit_per_minute}/minute"],
)


# ─── Lifespan ─────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: warm ML/NLP singletons ONCE (imports already load weights,
    # patterns + graph data at module import; this just faults them in now
    # instead of on first request).
    try:
        from ml.triage_engine import MATCHER_PATTERNS, SYMPTOM_TO_DISEASE, DISEASE_TO_TRIAGE, triage_engine  # noqa: F401
        from services.symptom_nlp import symptom_processor  # noqa: F401
        from services.external_nlp import get_term_extraction_service
        get_term_extraction_service()  # builds MatcherPatternIndex once
        logger.info(
            f"ML warmed: {len(MATCHER_PATTERNS)} ICD conditions, "
            f"{len(SYMPTOM_TO_DISEASE)} s2d edges, {len(DISEASE_TO_TRIAGE)} d2t edges"
        )
    except Exception as e:
        logger.warning(f"ML warm-up failed (will lazy-load): {e}")
    # Startup: verify DB connectivity (bounded — never block listen on Neon)
    if not settings.database_url:
        logger.warning("DATABASE_URL not set — root .env not configured; DB-backed endpoints will fail until it is")
    elif await _ping_db(settings.db_ping_timeout_seconds):
        logger.info("Neon DB connection established")
    else:
        logger.warning(
            f"DB connectivity check failed/timed out after {settings.db_ping_timeout_seconds}s "
            "(check root .env) — server continues starting; /health reports degraded"
        )
    yield
    # Shutdown: dispose engine
    try:
        await get_async_engine().dispose()
    except Exception:
        pass
    logger.info("DB engine disposed")


# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Swasthara AI API",
    description="Intelligent Medical Triage, Symptom Analysis and Emergency Response System",
    version=settings.app_version,
    default_response_class=ORJSONResponse,  # faster JSON serialization (requires `orjson`)
    # API docs in dev (DEBUG=true) or when DOCS_ENABLED=true; off in production
    docs_url="/docs" if DOCS_ENABLED else None,
    redoc_url="/redoc" if DOCS_ENABLED else None,
    openapi_url="/openapi.json" if DOCS_ENABLED else None,
    lifespan=lifespan,
)

# ─── Rate Limiting ────────────────────────────────────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ─── Proxy Headers (Nginx) ───────────────────────────────────────────────────
app.add_middleware(ProxyHeadersMiddleware, trusted_hosts="*")

# ─── GZip (compress JSON responses >= 1KB) ────────────────────────────────────
app.add_middleware(GZipMiddleware, minimum_size=1000)

# ─── Security Headers ─────────────────────────────────────────────────────────
app.add_middleware(SecurityHeadersMiddleware)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),  # no more wildcard *
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth_router,         prefix="/api/v1/auth",         tags=["Auth"])
app.include_router(integration_router,  prefix="/api/v1/integration",  tags=["External Integration"])
app.include_router(chat_router,         prefix="/api/v1/chat",         tags=["Chatbot"])
app.include_router(triage_router,       prefix="/api/v1/triage",       tags=["Triage"])
app.include_router(facilities_router,   prefix="/api/v1/facilities",   tags=["Facilities"])
app.include_router(ambulance_router,    prefix="/api/v1/ambulance",    tags=["Ambulance"])
app.include_router(registration_router, prefix="/api/v1/registration",  tags=["Registration"])
app.include_router(admin_router,        prefix="/api/v1/admin",         tags=["Global Admin"])


# ─── Root & Health ────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "service": "Swasthara AI",
        "status": "operational",
        "version": settings.app_version,
        "endpoints": {
            "auth": "/api/v1/auth",
            "integration": "/api/v1/integration",
            "chat": "/api/v1/chat",
            "triage": "/api/v1/triage",
            "facilities": "/api/v1/facilities",
            "ambulance": "/api/v1/ambulance",
            "registration": "/api/v1/registration",
            "docs": "/docs" if DOCS_ENABLED else None,
        },
    }


@app.get("/health")
async def health_check():
    # Real (bounded) DB status instead of a hardcoded "healthy". Always HTTP
    # 200 so launchers/health probes treat "listening" as ready; the payload
    # distinguishes healthy vs degraded.
    db_ok = await _ping_db(5.0) if settings.database_url else False
    return {
        "status": "healthy" if db_ok else "degraded",
        "database": "connected" if db_ok else "unreachable",
        "services": ["nlp", "ml_pipeline", "facility_search", "ambulance", "auth", "integration"],
    }


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=int(os.environ.get("AI_ENGINE_PORT", "8000")),
        reload=False,
    )
