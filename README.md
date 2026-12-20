# Swasthara Platform

**A hospital & emergency-care platform prototype** — one landing page that routes patients to an AI triage/map experience, facilities to their role-based dashboards, and everyone to registration; powered by a hospital terminal, an AI triage engine, live nearby-healthcare search, and a real-time ambulance dispatch prototype.

> **Built on free-tier services:** Next.js · React · MongoDB · PostgreSQL (Neon) · FastAPI · Leaflet/OpenStreetMap · OSRM · Overpass · Uber H3 — no paid map/routing APIs anywhere.

> ⚠️ **Prototype only.** Not for real medical, clinical, or emergency use.
> AI triage output is not medical advice. Do not enter real patient data.
---

## Table of Contents

- [Overview](#overview)
- [System architecture](#system-architecture)
- [Repository structure](#repository-structure)
- [The three doors (routing)](#the-three-doors-routing)
- [Applications](#applications)
  - [1. Hospital Terminal — `:3000`](#1-hospital-terminal--3000)
  - [2. AI Chat + Map + Nearby — `:3003`](#2-ai-chat--map--nearby--3003)
  - [3. AI Engine (FastAPI) — `:8000`](#3-ai-engine-fastapi--8000)
  - [4. Ambulance Dispatch (in-process)](#4-ambulance-dispatch-in-process)
- [Shared packages](#shared-packages)
- [Users, roles & permissions](#users-roles--permissions)
- [Data & external services](#data--external-services)
- [Quick start](#quick-start)
- [Running each service](#running-each-service)
- [Environment variables](#environment-variables)
- [Ports](#ports)
- [API reference (summary)](#api-reference-summary)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Documentation index](#documentation-index)
- [Known limitations](#known-limitations)

---

## Overview

Swasthara connects three actors in healthcare delivery:

| Actor | What they get |
|---|---|
| **Patients / customers** | No-login AI symptom triage chat, a facilities map with road routing, nearby hospitals/clinics/pharmacies/blood banks sorted by distance and driving ETA, and emergency ambulance dispatch. |
| **Facilities & staff** | A complete hospital terminal: bed allocation, patients, appointments, doctor workflow, case files, prescriptions, pharmacy dispensing, lab desk, clinic/OPD, HR, shifts, notifications, and super-admin facility licensing — all gated by role + facility type. |
| **Platform admins** | Registration for every user type (facilities, doctors, all staff roles), super-admin facility control, and a shared database so registrations appear everywhere instantly. |

**Key ideas**

- **One landing page, three doors** at `http://localhost:3000/` — Customer/AI panel · Facility login router · Register (see [Routing](#the-three-doors-routing) and [`docs/ROUTING.md`](docs/ROUTING.md)).
- **Monorepo with npm workspaces** — two Next.js apps + three shared packages, one root `.env`, one MongoDB for terminal data, one Neon Postgres for AI-engine data.
- **Free geospatial stack** — Leaflet + OpenStreetMap tiles, Overpass API for live facility data, OSRM for road routes/ETAs, H3 for spatial indexing. Every external call has a timeout + fallback.

---

## System architecture

```mermaid
flowchart TB
    subgraph Entry["Entry — http://localhost:3000/"]
        LAND["Landing page<br/>3 doors"]
    end

    subgraph Apps["Frontend apps"]
        TERM["Hospital Terminal :3000<br/>Next.js 16 · dashboards · MPIN login<br/>beds · cases · pharmacy · lab · clinic · HR"]
        AICHAT["AI Chat :3003<br/>Next.js · triage chat · map<br/>nearby healthcare + routing"]
        AMBWEB["Ambulance Dispatch /dispatch<br/>inside AI Chat :3003<br/>Leaflet map · live fleet · SOS"]
    end

    subgraph Pkgs["Shared packages (npm workspaces)"]
        CORE["@swasthara/core<br/>User/Facility models · auth factory · ai-engine client"]
        AIUI["@swasthara/ai-ui<br/>ChatPanel · MapPanel · NearbyHealthcare"]
        UI["@swasthara/ui<br/>.mc-* design system · skeletons · tables"]
    end

    subgraph Backend["Backends & data"]
        AIE["AI Engine :8000<br/>FastAPI · triage ML (GNN+ANN+tree)<br/>ICD-10-CM 2026 · JWT · rate limiting"]
        AMBAPI["Dispatch API /api/dispatch<br/>in-process on :3003 (in-memory)<br/>H3 index · simulation · rerouting"]
        MONGO[("MongoDB Atlas<br/>terminal: users, facilities,<br/>patients, beds, cases…")]
        PG[("Neon PostgreSQL<br/>AI engine: auth, sessions,<br/>facilities, ambulance records")]
    end

    subgraph Free["Free external services"]
        OSRM["OSRM demo server<br/>routes + Table ETAs"]
        OVR["Overpass API (OSM)<br/>live hospitals/pharmacies"]
        TILES["OpenStreetMap tiles"]
    end

    LAND -->|"1 · /customer/*"| AICHAT
    LAND -->|"2 · /facility/login"| TERM
    LAND -->|"3 · /register/*"| TERM
    TERM --> CORE & UI & AIUI
    AICHAT --> AIUI & UI
    TERM --> MONGO
    TERM -->|"referral handoff"| AIE
    AICHAT -->|"chat / triage"| AIE
    AIE --> PG
    AMBWEB --> AMBAPI
    AMBAPI --> OSRM & OVR
    AICHAT -.-> AMBAPI
    AICHAT --> OSRM & OVR & TILES
    TERM --> TILES
```

**Data flow highlights**

- Terminal and AI engine share a **referral handoff**: a patient triaged in chat mints a short-lived signed token; the terminal verifies it at `/api/swasthara/referral/verify` and shows the referral banner after MPIN login.
- Registrations go straight into the shared MongoDB models (`@swasthara/core`), so a doctor/facility/staff user registered on `:3000` can immediately log in to the terminal, pharmacy, lab, clinic, or HR panels.
- The ambulance dispatch prototype runs **in-process inside ai-chat** (in-memory store) so it can be demoed without touching production data — and without a second server to start.

---

## Repository structure

```
swasthara/
├─ package.json                 # npm workspaces root (dev/build/start for :3000+:3003)
├─ .env.example                 # ONE root .env for every service — copy to .env
├─ README.md                    # ← you are here
│
├─ apps/
│  ├─ hospital_terminal/        # Next.js 16 app :3000 — landing, login router, register,
│  │                            # dashboards, allocator, doctor/pharmacy/lab/clinic/HR…
│  │  ├─ app/                   # routes (pages) + API routes + proxy.ts auth gate
│  │  ├─ components/            # sidebar, skeletons, alert host, ai-status…
│  │  ├─ lib/                   # auth, dbConnect, permissions, route-home, resolve-*
│  │  └─ model/                 # one-line re-exports of @swasthara/core models
│  │
│  ├─ ai-chat/                  # Next.js app :3003 — AI triage chat, facilities map,
│  │                            # nearby healthcare (+ /api/nearby-healthcare, /api/route)
│  │  ├─ app/                   # /, /chat, /map, /nearby, /dispatch, api/*
│  │  ├─ components/            # Breadcrumbs, skeletons, icons
│  │  └─ lib/                   # ai-engine.ts client re-export + dispatch engine
│  │                            # (config · store · geo (H3) · osrm · hospitals
│  │                            #  dispatch · simulation · engine)
│
├─ packages/
│  ├─ core/                    # @swasthara/core — Mongo models (User/Facility),
│  │                           # dbConnect, createAuthOptions factory, AI-engine client
│  ├─ ai-ui/                   # @swasthara/ai-ui — ChatPanel, MapPanel,
│  │                           # NearbyHealthcare (+ HealthcareMap/Card/Filters), DispatchPanel,
│  │                           # OSRM/Overpass libs
│  └─ ui/                      # @swasthara/ui — .mc-* design system CSS + UI primitives
│
├─ services/
│  └─ ai-engine/               # FastAPI :8000 — triage ML, chat, facilities, ambulance API,
│     ├─ api/                  # auth · chat · triage · facilities · ambulance · registration · admin
│     ├─ ml/                   # triage engine (GNN/ANN/decision-tree weights, ICD-10-CM 2026)
│     ├─ core/ services/       # integration graph, facility/ambulance services, NLP
│     ├─ database/ auth/       # SQLAlchemy async (Neon), Alembic migrations, JWT auth
│     ├─ middleware/           # security headers, rate limiting (slowapi)
│     ├─ static-frontend/      # legacy static UI + nginx
│     ├─ tests/  start.ps1 / start.sh
│     └─ README.md             # AI-engine deep-dive
│
├─ docs/
│  ├─ ROUTING.md               # the 3-door routing map (authoritative)
│  ├─ architecture/  audit/  deployment/  optimization/  security/
│  └─ …                        # audits, deployment guides, optimization notes
│
└─ scripts/                    # Windows launchers
   ├─ start_everything.bat     # one-click: backend :8000 + terminal :3000 + ai-chat :3003
   ├─ start_project.bat        # install + start all (root npm run dev)
   ├─ wait_for_services.ps1    # waits for health, then opens pages together
   ├─ close_everything.bat     # kill everything on the project ports
   └─ clean_caches.bat         # clear Next caches after junction/Turbopack issues
```

---

## The three doors (routing)

Top-level entry is the **Hospital Terminal on `:3000`** (`/`). Full detail: [`docs/ROUTING.md`](docs/ROUTING.md).

```
http://localhost:3000/   Landing page (public)
│
├─ 1 · Customer / AI panel (no login) ──────── redirects to ai-chat :3003
│    ├─ /customer/chat     → :3003/chat      AI triage chat
│    ├─ /customer/map      → :3003/map       AI map + road route
│    └─ /customer/nearby   → :3003/nearby    nearby healthcare + routing
│
├─ 2 · Facility login → router (hospitals, clinics, pharmacies, labs)
│    ├─ /facility/login    door (?type=hospital|clinic|pharmacy|lab hint)
│    ├─ /login             canonical MPIN login (Lab 4-digit · Clinic 4-digit · Hospital 6-digit)
│    └─ after login, routed by role + facilityType (lib/route-home.ts):
│         superadmin→/super-admin/facilities · admin→/dashboard
│         doctor→/doctor/workflow (clinic→/clinic) · lab_technician→/lab
│         pharmacist→/pharmacy · hr→/hr · receptionist→/appointments · patient→/doctor/cases
│
└─ 3 · Register (public)
     ├─ /register/facility   hospital | clinic | lab + first admin (?type= preselects)
     ├─ /register/doctor     doctor full-profile wizard
     └─ /register/staff      pharmacist · lab technician · receptionist · hr · admin · view-only
```

Legacy aliases still work: `/hub` → `/`, `/login`, `/register/hospital`, and `:3003/chat|map|nearby` directly. All deep links (`/dashboard`, `/clinic`, `/lab`, `/pharmacy`, `/doctor/*`, `/allocator/*`, `/hr`, …) are unchanged and protected by `apps/hospital_terminal/proxy.ts`.

---

## Applications

### 1. Hospital Terminal — `:3000`

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · NextAuth v4 (MPIN credentials) · Mongoose/MongoDB · Tailwind CSS 4 · Radix UI · next-themes · Sonner · Lucide icons.

**What it does**

- **Landing + 3-door routing** (`app/page.tsx`, `app/hub/page.tsx` redirect, `app/facility/*`, `lib/route-home.ts`).
- **Registration hub** (`app/register/*`): facility wizard (hospital/clinic/lab + admin MPIN), doctor wizard (profile/specialization/availability/contact, draft autosave), staff registration for all other roles.
- **Dashboards by role/facility:** hospital dashboard & bed allocator (`/allocator*`, `/admin/wards`), clinic/OPD desk (`/clinic*`), lab desk (`/lab*`), pharmacy dispense queue (`/pharmacy`), HR console (`/hr*`), super-admin facility licensing (`/super-admin/facilities`, `/superadmin`).
- **Clinical workflow:** patients, appointments + scheduler + missed visits, doctor workflow inbox, case files (sectioned, audited, attachments), prescriptions, test reports, shifts.
- **APIs** (`app/api/*`): patients, beds, cases (+events/audit/attachments), appointments, prescriptions, test-reports, wards, shifts, notifications, users, facilities, allocator, HR, superadmin analytics/control, pharmacy prescriptions, register (hospital/doctor/staff/facilities), swasthcare referral intake/allocate/sync, seed/reset.
- **Auth:** MPIN login with facility gating (`@swasthara/core` factory): Lab box accepts lab staff only, Clinic box clinic staff only, Hospital box hospital staff (by role). Route protection in `proxy.ts`.

**Run**

```bash
npm run dev --workspace=apps/hospital_terminal   # :3000
npm run build --workspace=apps/hospital_terminal
```

### 2. AI Chat + Map + Nearby — `:3003`

**Stack:** Next.js 16 · React 19 · Leaflet/react-leaflet · shared `@swasthara/ai-ui` + `@swasthara/ui`.

**What it does**

- **`/`** — AI panel home (chat + map cards).
- **`/chat`** — AI triage chat (`ChatPanel`): symptom description → triage level + facility suggestions via the AI engine (`:8000`).
- **`/map`** — full facilities map (`MapPanel`): hospitals/clinics/labs with OSRM routing on OSM vector tiles.
- **`/nearby`** — nearby healthcare (`NearbyHealthcare`): browser geolocation → Overpass search (hospitals, clinics, pharmacies, blood banks) → nearest 5 per category, straight-line + road distance/ETA (OSRM Table), **Route** button draws the driving polyline, Directions/Call actions. Server routes: `GET /api/nearby-healthcare?lat&lon&radius`, `GET /api/route?fromLat&fromLon&toLat&toLon|dests`.
- Sidebar links back to Swasthara Home (`:3000/`) and Facility Login (`:3000/facility/login`).

**Run**

```bash
npm run dev --workspace=apps/ai-chat   # :3003
```

> The `:3000/customer/*` URLs redirect here — set `AI_CHAT_URL` in root `.env` if the AI app moves in production.

### 3. AI Engine (FastAPI) — `:8000`

**Stack:** Python · FastAPI · Uvicorn · SQLAlchemy async + Alembic · Neon PostgreSQL (asyncpg) · JWT (python-jose) · slowapi rate limiting · NumPy/NetworkX ML.

**What it does**

- **Triage ML ensemble** — GNN + ANN + clinical decision tree over **ICD-10-CM 2026 (4,649 conditions)**, symptom NLP (local + optional external provider), triage levels L1–L4.
- **Routers** under `/api/v1`: `auth` · `chat` · `triage` · `facilities` · `ambulance` (DB-record availability/dispatch) · `registration` · `admin` · `integration` (terminal referral-token handoff).
- **Security:** security-headers middleware, CORS allowlist (no wildcard), GZip, per-IP rate limits, timing-safe shared-secret checks, no default secrets.
- Warm-up on lifespan: ML/NLP singletons + matcher index loaded once at startup; `/health` reports DB + services.

**Run**

```powershell
cd services\ai-engine
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
# or: python main.py   ·   .\start.ps1
```

Docs: `http://localhost:8000/docs` (when `DOCS_ENABLED=true`).

### 4. Ambulance Dispatch (in-process)

**Stack:** Node ≥18.17 · Next.js route handlers · **h3-js** · Leaflet/OSM · OSRM (route + Table) · Overpass. In-memory store, zero setup.

The prototype used to be a standalone Express + Socket.io server on `:3100`. It now runs **inside ai-chat on `:3003`**: the engine lives in `apps/ai-chat/lib/dispatch/`, route handlers expose it under `/api/dispatch/*`, and the console at `/dispatch` polls `/api/dispatch/state` every 2s. One server, one port.

**What it does**

- **Live simulated fleet:** 8 ambulances (3 ALS / 5 BLS) patrol Mumbai (Bandra) on real OSRM routes; GPS ticks every **2s**, delivered with each state poll.
- **SOS:** click anywhere on the map (or use geolocation / “Simulate SOS”) with severity Critical/High/Moderate + optional patient name/condition.
- **Smart dispatch:** H3 ring search → OSRM Table driving ETAs for the nearest 8 → severity rules (critical → fastest ALS; high → ALS within 8 min; moderate → fastest).
- **Two-leg routing:** Leg 1 ambulance→patient (blue), then Leg 2 patient→nearest hospital by driving ETA (purple; seeded + live Overpass hospitals merged).
- **Traffic + rerouting:** dashboard toggle for the SV Road jam; units slow inside zones and routes recompute automatically when traffic lies ahead or the unit deviates >300 m.
- **APIs:** `GET /api/dispatch/health|state|hospitals?lat&lng` · `POST /api/dispatch/incidents|traffic|sim/reset`.

**Run**

```bash
npm install   # at repo ROOT — single root node_modules for the whole project (workspace install)
npm run dev --workspace=apps/ai-chat   # :3003 — engine starts on the first /api/dispatch request
```

Open http://localhost:3003/dispatch. *No second server, no extra port, no MongoDB/Postgres — the store is in-memory and resets on restart.*

---

## Shared packages

| Package | Contents |
|---|---|
| **`@swasthara/core`** (`packages/core`) | Canonical MongoDB layer (`dbConnect` pooled), `User` + `Facility` Mongoose models (superset schemas, all roles), `createAuthOptions` NextAuth factory (terminal facility-gating + role-gated variants), and the client-safe AI-engine client (`@swasthara/core/ai-engine`). Per-app files are one-line re-exports. |
| **`@swasthara/ai-ui`** (`packages/ai-ui`) | Shared AI surfaces: `ChatPanel`, `MapPanel`, `NearbyHealthcare` (+ `HealthcareMap`, `HealthcareCard`, `HealthcareFilters`, `LocationStatus`, `UserLocationMarker`), plus `lib/` — haversine/distance, healthcare types, OSRM route/table, Overpass query/fetch (mirror rotation + per-mirror timeouts). CSS via `@swasthara/ai-ui/ai.css`. **Consuming apps must `@source` this package in Tailwind** (see Troubleshooting). |
| **`@swasthara/ui`** (`packages/ui`) | Design system: canonical `.mc-*` CSS (`styles.css` — cards, tables, badges, buttons, sidebar, dark/forest/sage/clay themes) + React primitives (button, card, input, badge, skeleton, data-table, page-skeleton, app-shell, empty-state, sheet, stat-card). |

---

## Users, roles & permissions

Canonical roles (`@swasthara/core` `UserRole`): `superadmin · admin · doctor · lab_technician · pharmacist · receptionist · hr · patient · user` (view-only). Facility types: `hospital · clinic · lab` (pharmacy staff register *under* a facility with role `pharmacist`).

| Role | Lands on | Notes |
|---|---|---|
| `superadmin` | `/super-admin/facilities` | Platform-wide facility licensing only; provisioned out-of-band |
| `admin` | `/dashboard` | Full facility access (all modules per `lib/permissions.ts`) |
| `doctor` (hospital) | `/doctor/workflow` | Case files, prescriptions, test reports (full edit) |
| `doctor` (clinic) | `/clinic` | OPD desk: visits, calendar, case files |
| `lab_technician` | `/lab` | Lab appointments/tests/results; case-file clinical edit |
| `pharmacist` | `/pharmacy` | Dispense queue from doctor prescriptions |
| `hr` | `/hr` | Staff/warfs/patients admin |
| `receptionist` | `/appointments` | General-info editing, booking, patient messages |
| `patient` | `/doctor/cases` | Own records only (linked patient record required) |
| `user` | facility desk / dashboard | View/print only |

- **Login:** MPIN boxes — Private Lab (4-digit) · Clinic/OPD (4-digit) · Hospital (6-digit; pharmacy/HR/receptionist use this box). Gating lives in the core auth factory; route rules in `proxy.ts`.
- **Registration:** `/register/facility` (creates facility + first admin), `/register/doctor` (full profile), `/register/staff` (all other roles). Patients are **not** self-registered (need a linked patient record — staff create them in `/admin/users`); superadmin is platform-provisioned only.
- **Permissions:** `apps/hospital_terminal/lib/permissions.ts` (`ROLE_PERMISSIONS`, access levels full / edit-general / view-only) enforced in API routes + own-record scoping for patients.

---

## Data & external services

| Store / service | Used by | Notes |
|---|---|---|
| **MongoDB Atlas** (`MONGODB_URI`) | Hospital Terminal via `@swasthara/core` Mongoose models | Users, facilities, patients, beds/wards, appointments, cases, prescriptions, test reports, shifts, notifications |
| **Neon PostgreSQL** (`DATABASE_URL`) | AI Engine via SQLAlchemy async + Alembic | Auth/users, chat sessions, facilities, ambulance dispatch records |
| **OSRM demo server** (`router.project-osrm.org`) | ai-chat nearby/route APIs, ambulance dispatch | Free routing + Table ETAs; override with `OSRM_BASE_URL` / self-hosted OSRM |
| **Overpass API** (OSM) | ai-chat `nearby-healthcare`, dispatch hospitals | Live hospitals/clinics/pharmacies/blood banks; mirrors rotate, failures fall back to seeds |
| **OSM tile server** | All maps (Leaflet) | `tile.openstreetmap.org` raster tiles |
| **AI Engine :8000** | Chat/triage, referral tokens | `NEXT_PUBLIC_AI_ENGINE_URL` must include `/api/v1` |

All four external geospatial calls are free-tier friendly: timeouts everywhere, mirror rotation for Overpass, straight-line/seeded fallbacks so features degrade instead of dying.

---

## Quick start

**Prerequisites:** Node.js ≥ 18.17 (20 recommended) · npm (workspaces) · Python 3.10+ (AI engine) · MongoDB Atlas URI · Neon Postgres URI (AI engine). Windows launchers are provided, but everything also runs on macOS/Linux.

```powershell
# 1 — clone & install (npm workspaces: ONE root npm install for everything,
#     single root node_modules)
git clone <your-repo-url> swasthara
cd swasthara
npm install

# 2 — environment: ONE root .env powers every service
copy .env.example .env     # then fill real values (see Environment variables)

# 3 — (optional) AI-engine Python deps
pip install -r services\ai-engine\requirements.txt

# 4 — run everything (pick one)
```

**Option A — everything at once (Windows):**

```powershell
.\scripts\start_everything.bat   # backend :8000 + terminal :3000 + ai-chat :3003, opens pages when ready
# ambulance dispatch rides along with ai-chat — http://localhost:3003/dispatch
```

**Option B — manual (any OS):**

```bash
npm run dev                                  # terminal :3000 + ai-chat :3003 (root)
cd services/ai-engine && python -m uvicorn app.main:app --port 8000 --reload   # AI engine :8000
# dispatch console: http://localhost:3003/dispatch (in-process, no extra server)
```

**Option C — production builds (Next apps):**

```bash
npm run build   # root: ai-chat then hospital_terminal
npm run start   # root: serves both prod builds
```

Then open:

- **http://localhost:3000/** — landing page (3 doors) ← start here
- http://localhost:3003/ — AI chat/map/nearby directly
- http://localhost:3003/dispatch — ambulance dispatch console (in-process)
- http://localhost:8000/health — AI engine health

> First time on a moved/cloned checkout? If `@swasthara/*` imports fail, run `npm install` at the root to re-link workspace junctions (see Troubleshooting).

---

## Running each service

| Service | Dev | Prod / build | Port |
|---|---|---|---|
| Hospital Terminal | `npm run dev --workspace=apps/hospital_terminal` | `npm run build --workspace=apps/hospital_terminal` → `npm run start --workspace=apps/hospital_terminal` | 3000 |
| AI Chat | `npm run dev --workspace=apps/ai-chat` | `npm run build --workspace=apps/ai-chat` → `npm run start --workspace=apps/ai-chat` | 3003 |
| AI Engine | `cd services/ai-engine && python -m uvicorn app.main:app --port 8000 --reload` (or `.\start.ps1`) | `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2` / Docker | 8000 |
| Ambulance Dispatch | *(in-process on ai-chat — no separate command)* | *(served by `:3003`)* | 3003 |

Root shortcuts: `npm run dev` (:3000+:3003) · `npm run build` · `npm run start`.

**Stopping:** `Ctrl+C` in each terminal. Port busy? `netstat -ano | findstr :<port>` → `taskkill /PID <pid> /T /F` (or `scripts\close_everything.bat`).

---

## Environment variables

One **root `.env`** (copy from [`.env.example`](.env.example)) powers the Next apps and the AI engine; `next.config.ts` files load it via dotenv. The dispatch engine reads the same root `.env` (via ai-chat).

| Variable | Default (example) | Used by |
|---|---|---|
| `MONGODB_URI` | `mongodb+srv://…/swasthara` | Terminal (all data) |
| `DATABASE_URL` / `DATABASE_URL_SYNC` | Neon Postgres URLs | AI engine (app / Alembic) |
| `NEXTAUTH_SECRET` / `NEXTAUTH_URL` | — / `http://localhost:3000` | Terminal auth (NextAuth) |
| `JWT_SECRET(_KEY)`, `JWT_ALGORITHM`, token expiries | `HS256`, 30m / 7d | AI engine auth |
| `SWASTHARA_API_SECRET` | — | Shared terminal ↔ AI-engine secret (**must match**) |
| `NEXT_PUBLIC_AI_ENGINE_URL` | `http://localhost:8000/api/v1` | Chat/triage client (**must include `/api/v1`**, inlined at build time) |
| `AI_CHAT_URL` | `http://localhost:3003` | `:3000/customer/*` redirects |
| `ALLOWED_ORIGINS` | `:3000,:3003,:8000,…` | AI engine CORS (no wildcard in prod) |
| `PORT` (terminal) / `AI_CHAT_PORT` | `3000` / `3003` | Next apps |
| Dispatch: `PORT`, `CITY_LAT/LNG/NAME`, `OSRM_BASE_URL`, `OVERPASS_URL`, `TICK_MS`, `SIM_SPEED`, `FLEET_SIZE`, `H3_RESOLUTION`, `SEARCH_RADIUS_KM` | Mumbai, public OSRM, `2000`, `15`, `8`, `7`, `20` | Dispatch engine (in ai-chat) |

Generate secrets: `python -c "import secrets; print(secrets.token_hex(32))"`. Never commit real secrets; `NEXT_PUBLIC_*` values are baked in at build time (rebuild after changing).

---

## Ports

| Port | Service | Entry URL |
|---|---|---|
| **3000** | Hospital Terminal (landing, login, register, all dashboards) | http://localhost:3000/ |
| **3003** | AI Chat (triage chat, map, nearby healthcare) + ambulance dispatch console (`/dispatch`) | http://localhost:3003/ |
| **8000** | AI Engine (FastAPI) | http://localhost:8000/health · `/docs` |

---

## API reference (summary)

**Hospital Terminal (`:3000/api/*`)** — NextAuth (`auth/[...nextauth]`); register: `register/hospital|doctor|staff|facilities`; clinical: `patients[/id]`, `appointments[/id]`, `cases[/id[/section|events|audit|attachments]]`, `prescriptions[/id]`, `pharmacy/prescriptions`, `test-reports[/id]`, `beds[/id/discharge]`, `wards`, `shifts[/id]`, `notifications[/id]`; ops: `allocator[/manual|transfer|availability]`, `users[/id]`, `facilities`, `facility-settings`, `hr/overview|facility|staff`, `superadmin/analytics|control|health` (Bearer-gated), `swasthcare/intake|allocate|sync-facility|referral/verify` (shared-secret), `seed|seed-sample|reset` (dev).

**AI Chat (`:3003/api/*`)** — `GET /api/nearby-healthcare?lat&lon&radius` (Overpass, mirror-rotating, cached client-side per location) · `GET /api/route?fromLat&fromLon&toLat&toLon` (single OSRM route) or `&dests=lat,lon;…` (batch ETAs).

**AI Engine (`:8000/api/v1/*`)** — `auth/*` (JWT register/login/refresh/me) · `chat/message`, `chat/session/{id}` · `triage/assess` · `facilities/search|emergency` · `ambulance/dispatch`, `ambulance/availability` · `registration/*` · `admin/*` · `integration/referral-token|facility-selected|allocation-*|health`. Root `/` lists endpoints; `/health` is the liveness probe. See [`services/ai-engine/README.md`](services/ai-engine/README.md).

**Ambulance Dispatch (`:3003/api/dispatch/*`, in-process)** — `GET /api/dispatch/health|state|hospitals?lat&lng` · `POST /api/dispatch/incidents {lat,lng,severity,patientName,condition}` · `POST /api/dispatch/traffic {zoneId,active}` · `POST /api/dispatch/sim/reset`. The console polls `/api/dispatch/state` every 2s for the full snapshot (fleet, incidents, route polylines, event log).

---

## Scripts

| Script | What it does |
|---|---|
| `scripts\start_everything.bat` | Windows one-click: checks Python deps → AI engine `:8000` → terminal `:3000` → ai-chat `:3003` → waits for health and opens pages together |
| `scripts\start_project.bat` | Copies `.env.example` if missing, `npm install`, starts AI engine + root `npm run dev` |
| `scripts\wait_for_services.ps1` | Polls each service URL (incl. warming first-page compile), then opens all tabs |
| `scripts\close_everything.bat` | Kills processes listening on the project ports |
| `scripts\clean_caches.bat` | Clears Next.js caches (Turbopack junction/panic recovery) |
| `apps/ai-chat/lib/dispatch/` | In-process dispatch engine — H3/OSRM routing, simulation tick, REST handlers |

---

## Deployment

- **Next apps:** AWS Amplify (Gen 3) — build from the repo root; per-app adapter config in each console. Runtime env: `MONGODB_URI`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `SWASTHARA_API_SECRET`, `AI_CHAT_URL` (prod AI origin), `NEXT_PUBLIC_AI_ENGINE_URL`. See [`docs/deployment/`](docs/deployment/).
- **AI engine:** AWS Lambda (free tier) — run `python services/ai-engine/build_lambda_zip.py`, upload `dist/ai-engine-lambda.zip` (python3.12, handler `lambda_handler.handler`, 1024 MB / 60 s), expose via a Function URL. Run migrations (`alembic upgrade head`) from a dev machine first.
- **Ambulance dispatch:** part of ai-chat — start it with `npm run dev --workspace=apps/ai-chat` and open `/dispatch`. Point `OSRM_BASE_URL` at a self-hosted OSRM for production fairness limits.
- **Production checklist:** HTTPS everywhere · unique strong secrets (same `SWASTHARA_API_SECRET` on terminal + engine) · CORS allowlists with real domains · self-host OSRM/Overpass (demo servers are fair-use) · health checks on `/health` endpoints · DB backups.
- **Booking payments & token queue:** optional Razorpay fee at booking (`feeAmountPaise`; unpaid bookings stay `pending_payment` until checkout/webhook confirms), patient token queue board at `/queue`, in-app doctor notifications on booking/payment/status changes.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Can't resolve '@swasthara/ui/styles.css'` / `@swasthara/core` on build | Workspace junctions stale (project moved). Run `npm install` at root to re-link; if Turbopack panics, run `scripts\clean_caches.bat`. |
| Nearby page layout collapsed / map never appears | `@swasthara/ai-ui` must be scanned by Tailwind: apps ship `@source "../../../packages/ai-ui/src"` in `app/globals.css` — don't remove it. Restart dev server after CSS changes. |
| “Healthcare search temporarily unavailable” (nearby) | Free Overpass servers flap at capacity. The API now rotates mirrors + retries once; use **Try again**. Self-host Overpass for reliability. |
| Map stuck on “Detecting your location…” | Allow location permission (lock icon in address bar) or use the retry button; GPS cold-fixes can take up to ~30s. |
| Login loops / 401s on terminal APIs | Check `NEXTAUTH_SECRET`/`NEXTAUTH_URL` in root `.env`; use the MPIN box matching your facility type (Lab/Clinic/Hospital). Dev-only bypass: `BYPASS_AUTH=true` (never in production). |
| Chat says AI engine unreachable | Start `:8000`; verify `NEXT_PUBLIC_AI_ENGINE_URL=http://localhost:8000/api/v1` and **rebuild** (it's inlined at build time). |
| Dispatch console stuck on “Connecting…” | Engine starts lazily on the first request — hit `/api/dispatch/health` once (or hard-refresh `/dispatch`). Stale build? `npm run build --workspace=apps/ai-chat`. |
| Port already in use (any service) | `netstat -ano \| findstr :<port>` → `taskkill /PID <pid> /T /F`, or `scripts\close_everything.bat`. |

---

## Documentation index

| Doc | Covers |
|---|---|
| [`docs/ROUTING.md`](docs/ROUTING.md) | Authoritative 3-door routing map, role→home router, legacy aliases |
| [`services/ai-engine/README.md`](services/ai-engine/README.md) | AI engine: ML stack, integration handoff, deployment, security hardening |
| [`docs/deployment/`](docs/deployment/) | Deployment guides (optimized + standard) |
| [`docs/architecture/`](docs/architecture/) · [`docs/audit/`](docs/audit/) · [`docs/security/`](docs/security/) · [`docs/optimization/`](docs/optimization/) | GCP architecture notes, bug/security audits, optimization reports |

---

## Known limitations

- **Free-tier externals:** public OSRM/Overpass demo servers have fair-use limits and can be intermittently busy — all callers retry/fall back (straight-line routes, seeded hospitals), but self-hosting is recommended for production.
- **Ambulance dispatch is a simulation:** in-memory store (restart = fresh sim), 15× clock, traffic zones are bounding-box speed factors (no per-road traffic model). Swap `store.js` for Redis/Postgres to scale.
- **AI engine needs its databases:** without valid Neon `DATABASE_URL`, chat/triage DB-backed endpoints degrade; terminal features need a reachable `MONGODB_URI`.
- **Builds must not require DB at build time:** terminal layout forces dynamic rendering for this reason; never pre-render DB-backed pages statically.

---

*Swasthara — hospital management, AI triage, nearby care & emergency dispatch on a Copyright (c) 2026 NewRookie1. All rights reserved. See [LICENSE](LICENSE).*
