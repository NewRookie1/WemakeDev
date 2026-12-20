"""
Swasthara AI — Entry Point
Delegates to app.main (FastAPI application).
Run with: python main.py          (from services/ai-engine/, or anywhere)
    or:   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

Reliability notes (fixed):
- No auto-reload by default. The previous `reload=settings.debug` watched the
  whole cwd — run from the repo root that meant scanning node_modules and
  the server appeared hung. Opt in explicitly with AI_ENGINE_RELOAD=1, which
  scopes watching to this directory only.
- The parent process no longer imports `app` (which loads the full ML stack)
  just to hand uvicorn a string; uvicorn imports app.main itself, once.
  `app` is still exported for `uvicorn main:app` compatibility.
- Port comes from AI_ENGINE_PORT (default 8000).
"""

import os
import sys
from pathlib import Path

# Ensure this directory is on sys.path so `app.main` resolves
_root = str(Path(__file__).resolve().parent)
if _root not in sys.path:
    sys.path.insert(0, _root)

for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

if __name__ != "__main__":
    # Imported as `main:app` by uvicorn — expose the ASGI app.
    from app.main import app  # noqa: F401

if __name__ == "__main__":
    import uvicorn
    from app.config import settings

    reload_enabled = os.environ.get("AI_ENGINE_RELOAD") == "1"
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=int(os.environ.get("AI_ENGINE_PORT", "8000")),
        reload=reload_enabled,
        reload_dirs=[_root] if reload_enabled else None,
    )
