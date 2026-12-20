# Routing — one landing page, three doors

Top-level entry is the **hospital_terminal app on `:3000`** (`/`). It routes to
exactly three areas: the customer/AI panel, the facility login router, and
registration. All pre-existing deep links (`/dashboard`, `/clinic`, `/lab`,
`/pharmacy`, `/doctor/*`, `/allocator/*`, `/hr`, …) are unchanged.

```
/  Landing page (public) — apps/hospital_terminal/app/page.tsx
│
├─ 1. Customer / AI panel                     (no login)
│    ├─ /customer        ──redirect──▶  ai-chat app (:3003) /
│    ├─ /customer/chat   ──redirect──▶  ai-chat app /chat      (AI triage chat)
│    ├─ /customer/map    ──redirect──▶  ai-chat app /map       (AI map + route)
│    └─ /customer/nearby ──redirect──▶  ai-chat app /nearby
│        Redirects are configured in apps/hospital_terminal/next.config.ts
│        (AI_CHAT_URL env, default http://localhost:3003). The ai-chat app
│        keeps serving /chat, /map, /nearby directly on :3003.
│
├─ 2. Facility login → router                 (hospitals, clinics, pharmacies, labs)
│    ├─ /facility            router: logged-in → own panel, else → login
│    ├─ /facility/login      door used by the landing page (?type=hospital |
│    │                       clinic | pharmacy | lab shows a hint banner)
│    └─ /login               canonical MPIN login page (NextAuth signIn page)
│        After MPIN login the user routes by role + facilityType
│        (apps/hospital_terminal/lib/route-home.ts — single source of truth):
│          superadmin     → /super-admin/facilities
│          admin          → /dashboard
│          doctor         → /doctor/workflow   (clinic facility → /clinic)
│          lab_technician → /lab
│          pharmacist     → /pharmacy
│          hr             → /hr
│          receptionist   → /appointments
│          patient        → /doctor/cases
│        Login boxes: Private Lab (4-digit) · Clinic/OPD (4-digit) ·
│        Hospital (6-digit; pharmacy/HR/receptionist staff use this box).
│        Panels stay protected by apps/hospital_terminal/proxy.ts.
│
└─ 3. Register                                (public)
     ├─ /register               hub with the three doors below
     ├─ /register/facility      hospital | clinic | lab + first admin
     │    (?type=hospital|clinic|lab preselects; form: /register/hospital,
     │     API: POST /api/register/hospital { facilityType })
     ├─ /register/doctor        doctor full-profile wizard
     │    (API: POST /api/register/doctor)
     └─ /register/staff         all other staff: pharmacist, lab_technician,
          receptionist, hr, admin, view-only user — facility + role + MPIN
          (API: POST /api/register/staff; each role lands on its panel
           after login via route-home.ts)
        Patients are not self-registered (a patient login requires a linked
        patient record — staff create it in /admin/users); superadmin is
        platform-provisioned only.
```

## Legacy aliases (still work)

| URL | Goes to |
|---|---|
| `/hub` | `/` (old 6-card hub is now the landing page) |
| `/login` | canonical facility login (unchanged) |
| `/register/hospital` | facility form (unchanged URL) |
| `:3003/chat`, `:3003/map`, `:3003/nearby` | AI app directly (unchanged) |

## Running

```bash
npm run dev   # terminal :3000 + ai-chat :3003 (root package.json)
```

Open `http://localhost:3000/` — doors 1–3 above. Set `AI_CHAT_URL` in the
root `.env` if the AI app is not on `http://localhost:3003` (production).
