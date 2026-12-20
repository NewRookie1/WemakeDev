"""
AWS Lambda entry point — wraps the FastAPI app with Mangum.

Used by the zip deployment: build_lambda_zip.py puts this file at the
archive root and Lambda's managed python3.12 runtime loads it as handler
`lambda_handler.handler`. Local/dev keeps using uvicorn via
`python main.py`.

Design notes:
- Mangum's default lifespan mode runs startup AND shutdown around every
  invocation, which would redo the ML warm-up (~3 s: ICD matcher, GNN,
  ANN weights) and reconnect Neon on each request. Instead the lifespan
  runs ONCE at module import (Lambda's init phase) and Mangum's
  per-invocation lifespan is disabled.
- The event loop created here is the execution environment's only loop:
  warm-up runs on it and Mangum reuses it for every request (its
  _setup_event_loop finds this one via asyncio.get_event_loop), so
  SQLAlchemy's pooled connections stay valid across invocations. No
  shutdown hook: Lambda freezes the process between invocations;
  pool_pre_ping in database/engine.py rides out connections dropped
  while frozen.
"""

import asyncio

from mangum import Mangum

from app.main import app  # noqa: E402  (zip root /var/task is on sys.path)

# One event loop for the execution environment's lifetime.
loop = asyncio.new_event_loop()
asyncio.set_event_loop(loop)


async def _warm() -> None:
    # FastAPI/Starlette user lifespan = ML warm-up + Neon connect.
    # app/main.py's lifespan ends in a bare `yield`; enter WITHOUT exiting
    # so the shutdown half (engine.dispose) never runs — the pinged
    # connection stays pooled for the environment's whole life. Lambda has
    # no graceful shutdown to hook anyway.
    cm = app.router.lifespan_context(app)
    await cm.__aenter__()
    # Intentionally no __aexit__.


loop.run_until_complete(_warm())

# lifespan="off": startup already happened above; Mangum would otherwise
# cycle startup/shutdown around every single request.
_mangum = Mangum(app, lifespan="off")

# EventBridge keep-warm pings are Scheduled Events, not HTTP requests. They
# exist only to re-invoke the function before Lambda's ~15 min idle timeout
# reclaims the environment; the expensive part (ML warm-up + Neon connect)
# already happened in the module-level code above, during this invocation's
# INIT phase. Answer them directly so Mangum never sees a non-HTTP event and
# the ping cannot surface as an error in CloudWatch.
_WARM_SOURCES = {"aws.events"}


def handler(event, context):
    if isinstance(event, dict) and event.get("source") in _WARM_SOURCES:
        return {
            "statusCode": 200,
            "body": '{"ok": true, "reason": "keep-warm"}',
        }
    return _mangum(event, context)
