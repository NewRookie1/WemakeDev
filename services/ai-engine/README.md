# Swasthara AI Chatbot Backend

Intelligent medical triage, symptom analysis, and emergency response system. This FastAPI backend processes patient symptoms, assesses emergency urgency, and connects patients with healthcare facilities or ambulance services.

**ML Stack:** GNN + ANN + Clinical Decision Tree ensemble | ICD-10-CM 2026 (4,649 conditions)

---

## Architecture Overview

This is a **standalone service** that must be deployed separately from the Hospital Terminal app.

```
Patient → swasthara_ai.html (Chat UI) → FastAPI Backend → PostgreSQL (Neon)
                                                ↓
                                    HTTP API (secure bearer)
                                                ↓
                            hackanthon (Hospital Terminal) → MongoDB
```

---

## Prerequisites

- Python 3.10+
- PostgreSQL database (Neon recommended for serverless)
- Hospital Terminal app running for full integration

---

## Local Development Setup

### 1. Environment Configuration

Copy and configure environment variables:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql+asyncpg://user:pass@ep-xxx.neon.tech/neondb?ssl=require
DATABASE_URL_SYNC=postgresql+psycopg2://user:pass@ep-xxx.neon.tech/neondb?sslmode=require

# JWT Auth
JWT_SECRET_KEY=$(python -c "import secrets; print(secrets.token_hex(32))")
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Integration with Terminal App
EXTERNAL_BACKEND_BASE_URL=http://localhost:3000
SWASTHARA_API_SECRET=shared_secret_must_match_terminal_app

# CORS (add your frontend URLs)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000,http://127.0.0.1:8000

# App
DEBUG=false
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Database Migration (Alembic)

```bash
# Initialize Alembic (first time only if needed)
alembic init alembic

# Create migration
alembic revision --autogenerate -m "Initial migration"

# Apply migration
alembic upgrade head
```

### 4. Run Development Server

```bash
# Option A (recommended): entrypoint — works from any cwd, no auto-reload
python main.py

# Option B: uvicorn directly (from services/ai-engine/)
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# Windows one-click (backend + static frontend, reads repo-root .env):
#   .\start.ps1
```

FastAPI runs at `http://localhost:8000` (startup takes ~10s while the ML
stack warms and Neon is pinged; `/health` reports real DB status).
Auto-reload is opt-in only: `AI_ENGINE_RELOAD=1 python main.py` (watches
this directory only — never run with a bare `--reload` from the repo root).

### 5. Access Documentation

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## Production Deployment

### Option A: AWS Lambda (zip, free tier) — recommended

Rebuild the package after backend changes and upload it to Lambda
(python3.12, handler `lambda_handler.handler`, 1024 MB / 60 s), then
expose it through a Function URL:

```powershell
python build_lambda_zip.py
# -> dist/ai-engine-lambda.zip (upload in the Lambda console)
```

Local runs are unaffected: `python main.py` still serves uvicorn on
:8000 with the full requirements.txt.
### Option B: Railway/Render Platform

1. Push code to GitHub
2. Connect to [Railway](https://railway.app) or [Render](https://render.com)
3. Add PostgreSQL database (Neon or provider-managed)
4. Set environment variables in dashboard
5. Deploy (auto-deploys on git push)

### Option C: VPS/Server Deployment

On your Ubuntu server:

```bash
# Clone repository
git clone <your-repo-url>
cd swasthara_ai_updated

# Setup virtual environment
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Environment variables
export DATABASE_URL="postgresql+asyncpg://..."
export JWT_SECRET_KEY="your_secret"
export SWASTHARA_API_SECRET="shared_secret"
export EXTERNAL_BACKEND_BASE_URL="https://your-terminal-domain.com"

# Database migrations
alembic upgrade head

# Install and configure systemd service
sudo tee /etc/systemd/system/swasthara-chatbot.service << EOF
[Unit]
Description=Swasthara AI Chatbot
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/swasthara_ai_updated
Environment="DATABASE_URL=postgresql+asyncpg://..."
Environment="JWT_SECRET_KEY=your_secret"
Environment="SWASTHARA_API_SECRET=shared_secret"
ExecStart=/home/ubuntu/swasthara_ai_updated/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable swasthara-chatbot
sudo systemctl start swasthara-chatbot

# Check status
sudo systemctl status swasthara-chatbot
```

---

## Integration with Hospital Terminal

### Security Model

- **Authentication**: Bearer token with shared secret
- **Timing-safe comparison**: Uses `crypto.timingSafeEqual` to prevent timing attacks
- **No default secrets**: Must explicitly set `SWASTHARA_API_SECRET`

### Terminal-to-Chatbot Handoff Flow

1. Patient completes triage in chatbot
2. Patient selects facility from map
3. Patient clicks "Hospital Terminal"
4. **Permission dialog**: "Open Hospital Terminal app now? This will share referral details..."
5. If confirmed:
   - Chatbot calls `/api/v1/integration/referral-token` to mint a short-lived signed token
   - **Mobile**: Attempts `swasthara-terminal://login?source=swasthara-chatbot&referral_token=...`, then web fallback
   - **Desktop**: Opens `http://localhost:3000/login?source=swasthara-chatbot&referral_token=...`
6. Terminal verifies token at `/api/swasthara/referral/verify`
7. Terminal shows verified referral banner, user logs in with MPIN
8. Staff can view patient details and assign bed/appointment

### Integration Endpoints (Called by Terminal)

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/v1/integration/facility-selected` | POST | Bearer | Facility selection from chatbot |
| `/api/v1/integration/referral-token` | POST | None | Mint signed referral token for terminal handoff |
| `/api/v1/integration/allocation-status/{session_id}` | GET | Bearer | Check allocation status |
| `/api/v1/integration/allocation-callback` | POST | Bearer | Terminal reports allocation result |
| `/api/v1/integration/health` | GET | None | Health check for integration |

### Chatbot-to-Terminal Endpoints (Called by Chatbot)

These are on the Terminal app (`hackanthon`):

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/swasthara/intake` | POST | New patient intake |
| `/api/swasthara/allocate` | POST | Allocate bed or schedule appointment |
| `/api/swasthara/sync-facility` | POST | Register new facility in terminal |

---

## Project Structure

```
swasthara_ai_updated/
├── main.py                  # FastAPI entry point (python main.py; AI_ENGINE_PORT/AI_ENGINE_RELOAD)
├── app/main.py              # Application factory: lifespan, /health, routers, docs gating
├── app/config.py            # Pydantic settings (root .env: JWT, DB, CORS, sql_echo)
├── integration.py          # Terminal integration router
├── 
├── auth/                   # JWT authentication
│   ├── router.py          # Login/register endpoints
│   ├── dependencies.py    # Token validation
│   └── schemas.py         # Pydantic models
│
├── database/              # Database layer
│   ├── engine.py          # SQLAlchemy async engine
│   ├── models.py          # ORM models
│   └── crud.py            # Async CRUD operations
│
├── middleware/            # Security middleware
│   └── security.py        # Security headers
│
├── alembic/               # Database migrations
├── requirements.txt
└── swasthara_ai.html     # Standalone chatbot UI
```

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | - | Async PostgreSQL URL (asyncpg) |
| `DATABASE_URL_SYNC` | Yes | - | Sync PostgreSQL URL (psycopg2) for migrations |
| `JWT_SECRET_KEY` | Yes | - | JWT signing secret (min 32 chars) |
| `JWT_ALGORITHM` | No | HS256 | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | 30 | Access token expiry |
| `REFRESH_TOKEN_EXPIRE_DAYS` | No | 7 | Refresh token expiry |
| `SWASTHARA_API_SECRET` | Yes | - | Shared secret with terminal app |
| `EXTERNAL_BACKEND_BASE_URL` | Yes | http://localhost:3000 | Terminal app base URL |
| `ALLOWED_ORIGINS` | No | localhost | CORS allowed origins (comma-separated) |
| `DEBUG` | No | false | Debug mode |
| `RATE_LIMIT_PER_MINUTE` | No | 100 | Global rate limit |
| `AUTH_RATE_LIMIT_PER_MINUTE` | No | 10 | Auth endpoints rate limit |

---

## Key API Endpoints

### Public Endpoints
- `GET /` - Service info and available endpoints
- `GET /health` - Health check
- `GET /docs` - Swagger UI
- `GET /redoc` - ReDoc documentation

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Current user profile

### Chat & Triage
- `POST /api/v1/chat/session` - Create a chat session (`{}` body; sessions also auto-create on first message)
- `POST /api/v1/chat/message` - Send chat message (`{session_id, message, location?}`; a symptom-bearing first message goes straight to triage)
- `POST /api/v1/triage/analyze` - NLP symptom analysis (`{text}`)
- `POST /api/v1/triage/predict` - Structured triage prediction (`{symptoms: [...]}`)

### Facilities & Ambulance
- `GET /api/v1/facilities/nearby?lat=&lng=` - Search nearby facilities
- `GET /api/v1/facilities/all` - List active facilities
- `POST /api/v1/ambulance/dispatch` - Dispatch ambulance (`{lat, lng, triage_level, condition}`)
- `POST /api/v1/ambulance/availability` - Check ambulance availability (`{lat, lng}`)

### Integration (with Terminal)
- `POST /api/v1/integration/facility-selected` - Forward facility selection
- `POST /api/v1/integration/generate-referral` - Mint terminal referral token
- `GET /api/v1/integration/allocation-status/{session_id}` - Check status
- `POST /api/v1/integration/allocation-callback` - Receive callback
- `GET /api/v1/integration/appointments/{session_id}` - List chat appointments
- `GET /api/v1/integration/health` - Integration health check

---

## Security Hardening (From Red Team Audit)

✅ **Rate Limiting**: Auth endpoints limited to 10/minute via `@auth_limiter.limit()`

✅ **No Default JWT Secret**: `JWT_SECRET_KEY` must be explicitly set

✅ **Service Auth**: `SWASTHARA_API_SECRET` required, no default fallback

✅ **Timing-Safe Comparison**: Bearer tokens compared with `timingSafeEqual`

✅ **CORS**: No wildcard `*`, explicit origin list required

✅ **SQL Injection Prevention**: SQLAlchemy parameterized queries + input sanitization

✅ **Refresh Token Rotation**: Hashed tokens stored, rotated on refresh

---

## Troubleshooting

### "Legacy api package not found" warning
This is expected if you don't have the full `api/` package. The app runs in minimal mode with auth + integration only. Add the `api/` directory for full chat/triage/facilities endpoints.

### Database connection errors
- Check Neon/PostgreSQL connection string format
- Verify `ssl=require` for Neon
- Ensure `DATABASE_URL_SYNC` uses `psycopg2`, not `asyncpg`

### "Unauthorized" on integration calls
- Verify `SWASTHARA_API_SECRET` matches exactly between chatbot and terminal
- Check Authorization header format: `Bearer <secret>`

### CORS errors in browser
- Add your frontend domain to `ALLOWED_ORIGINS`
- Do not use wildcards in production

---

## Two-App Deployment Checklist

When deploying both apps:

- [ ] Terminal app: Set `SWASTHARA_API_SECRET` (generate new)
- [ ] Chatbot app: Set identical `SWASTHARA_API_SECRET`
- [ ] Chatbot app: Set `EXTERNAL_BACKEND_BASE_URL` to terminal domain
- [ ] Both apps: Set strong, unique `JWT_SECRET_KEY` / `NEXTAUTH_SECRET`
- [ ] Chatbot: Configure Neon PostgreSQL
- [ ] Terminal: Configure MongoDB Atlas
- [ ] Terminal: Add `/api/swasthara/*` to allowed paths in middleware
- [ ] Both: Configure CORS with production domains
- [ ] Both: Enable HTTPS in production
- [ ] Both: Set up health check endpoints for monitoring

---

## Support

For issues with:
- **Chatbot backend**: Check FastAPI logs and `/health` endpoint
- **Terminal integration**: Verify shared secret and check terminal `/api/swasthara` endpoints
- **Database**: Verify Neon/MongoDB connection strings and IP whitelists
