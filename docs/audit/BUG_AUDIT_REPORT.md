# SwasthCare Platform V0.8 — Complete Bug Audit & System Analysis

**Date:** 2026-09-21  
**Audited Components:** 6 Next.js Apps + 1 Python AI Engine  
**Total Bugs Found:** 127 (deduplicated)  
**Severity Breakdown:** Critical: 22 | High: 34 | Medium: 48 | Low: 23

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Doctor-Centered Perspective Analysis](#2-doctor-centered-perspective-analysis)
3. [Critical Bugs (Immediate Fix Required)](#3-critical-bugs)
4. [High Severity Bugs](#4-high-severity-bugs)
5. [Medium Severity Bugs](#5-medium-severity-bugs)
6. [Low Severity Bugs](#6-low-severity-bugs)
7. [Role-Based Bug Impact Matrix](#7-role-based-bug-impact-matrix)
8. [Top 10 Fixes by User Impact](#8-top-10-fixes-by-user-impact)

---

## 1. Executive Summary

The SwasthCare platform has **127 identified bugs** across all services. The most urgent issues are:

- **22 Critical bugs** — authentication bypass, credential leaks, race conditions, unauthenticated destructive endpoints
- **34 High bugs** — missing auth checks, data isolation failures, no CSRF protection, patient safety risks
- **48 Medium bugs** — broken UX, missing validation, performance issues, hardcoded URLs
- **23 Low bugs** — cosmetic issues, minor UX gaps, code quality

**Platform-wide systemic issues:**
- All 7 `.env` files contain production database credentials committed to source control
- `BYPASS_AUTH=true` is active on all 6 Next.js portals
- MPINs (login credentials) are stored in plaintext, returned in API responses, and displayed in UI
- No CSRF protection on any portal
- No rate limiting on any login endpoint
- Race conditions in bed allocation (no atomic operations)
- Cross-facility data leakage (no facility scoping on queries)

---

## 2. Doctor-Centered Perspective Analysis

### Can a doctor easily view patient records?
**PARTIALLY BROKEN.** The patient list loads, but:
- Dashboard shows **global stats** instead of facility-scoped data (M-HUB-5)
- If session lookup fails, `.catch(() => null)` silently proceeds **without scoping**, returning ALL cases to unauthenticated users (M-TERM-1)
- Patient search has no debouncing and re-fetches on every keystroke

### Can they create cases/prescriptions without friction?
**NO — multiple friction points:**
- Prescription submission **silently swallows errors** — doctor gets no feedback when submission fails (M-TERM-14, M-TERM-15)
- The `appointments` form has a `"checkup"` option that **fails validation** because the model enum doesn't include it (M-TERM-9)
- The `getAvailableTimeSlots` function compares dates as strings and **never matches** — shift-based time slot filtering is completely broken (M-TERM-10, M-TERM-11)

### Are lab results easy to find and read?
**PARTIALLY.** The test report list loads, but:
- No facility scoping — lab techs at Hospital A see reports from Hospital B
- Error handling on submission is missing — failed uploads give no feedback

### Is the shift schedule working properly?
**BROKEN.**
- Shift dates are compared as strings vs Date objects — **never matches** (M-TERM-10)
- Weekly roster is **hardcoded to 5 doctors** — any hospital with more doctors has invisible staff (M-TERM-6)
- Shifts API has **no auth** — anyone can create/delete shifts (H-TERM-1, H-TERM-2)

### Are notifications appearing correctly?
**MOSTLY.** Notifications load and display, but:
- `prescription` notification type uses undefined badge class (M-TERM-18)
- No real-time updates — requires page refresh

### Doctor's Biggest Pain Points (Prioritized):
1. **Appointment time slots are broken** — can't see available times
2. **Prescription submission fails silently** — no error feedback
3. **Dashboard shows wrong data** — global instead of facility-scoped
4. **Shift schedule limited to 5 doctors** — can't see full roster
5. **No keyboard shortcuts** — everything requires mouse clicks

---

## 3. Critical Bugs

### CRIT-01: Production Database Credentials Committed to Repo
- **Files:** All 7 `.env` files
- **Values:** MongoDB `exi:yLtufxx3y4Sv4PVO`, PostgreSQL `neondb_owner:npg_BN7unDl4GWzJ`
- **Impact:** Full database access for anyone with repo access. HIPAA/GDPR violation.

### CRIT-02: Authentication Bypass Enabled (`BYPASS_AUTH=true`)
- **Files:** All 6 Next.js `.env` files
- **Impact:** Any unauthenticated user gets admin-level access to all portals.

### CRIT-03: NEXTAUTH_SECRET Leaked (JWT Session Forgery)
- **Files:** All 6 Next.js `.env` files
- **Value:** `20e81458586249f10942a6050f2c4f1b640d3e00b70733ffbd889b57b0459631`
- **Impact:** Attacker can forge valid session tokens for ANY user role.

### CRIT-04: Inter-Service API Secret Leaked
- **Files:** All 7 `.env` files
- **Value:** `3da32d79a2441a3ad692d13097d2efaf30b604023665dbe056457bb974d9ffd8`
- **Impact:** Forge referral tokens, bypass inter-service auth, manipulate bed allocations.

### CRIT-05: JWT Secret Key for AI Engine Leaked
- **File:** `services/ai-engine/.env` line 15
- **Value:** `fbb1a5fa3f76ce7b0c41e48090aaadff97e514a53578856be82598b1fcea35cd`
- **Impact:** Forge JWT tokens for AI engine API.

### CRIT-06: Race Condition — Concurrent Bed Allocation
- **File:** `apps/hospital_terminal/app/api/allocator/route.ts` lines 21-38
- **Bug:** `findOne({status:"available"})` then `save()` is not atomic. Two concurrent requests claim the same bed.
- **Fix:** Use `findOneAndUpdate({status:"available"})` with condition check.

### CRIT-07: Race Condition — Patient ID Collision
- **File:** `apps/hospital_terminal/app/api/swasthcare/allocate/route.ts` lines 32-33
- **Bug:** `countDocuments()` then sequential ID generation — concurrent requests generate duplicate IDs.
- **Fix:** Use atomic counter or `Date.now() + randomBytes()`.

### CRIT-08: Users API Has No Auth — Anyone Can List/Delete Users
- **File:** `apps/hospital_terminal/app/api/users/route.ts` lines 8-12
- **Bug:** `GET /api/users` returns ALL users with no auth. `DELETE /api/users/[id]` deletes any user.
- **MPINs are returned** in the response (`.select("-password")` doesn't exclude `mpin`).

### CRIT-09: Bed Allocation Endpoints Have No Auth
- **Files:** `api/allocator/route.ts`, `api/allocator/manual/route.ts`, `api/allocator/transfer/route.ts`, `api/allocator/availability/route.ts`, `api/beds/[id]/discharge/route.ts`
- **Bug:** All bed manipulation endpoints have zero authentication checks.

### CRIT-10: Emergency Mode in AI Chat Does Not Contact Backend
- **File:** `apps/ai-chat/app/chat/page.tsx` lines 111-115
- **Bug:** `onEmergency` creates a hardcoded local triage object. No server-side triage, no ambulance dispatch, no facility recommendation.

### CRIT-11: No Auth on AI Engine Ambulance Dispatch
- **File:** `services/ai-engine/api/ambulance.py` lines 12-35
- **Bug:** Anyone can dispatch ambulances to any location without authentication.

### CRIT-12: No Auth on AI Engine Facility Registration
- **File:** `services/ai-engine/api/registration.py` lines 10-22
- **Bug:** Anyone can register fake medical facilities.

### CRIT-13: No Auth on Chat, Triage, and Facility Endpoints
- **File:** `services/ai-engine/api/chat.py`, `triage.py`, `facilities.py`
- **Bug:** All semi-public health tools lack any authentication or request tracking.

### CRIT-14: Flask App Has Zero Authentication on All Routes
- **File:** `services/ai-engine/flask_app.py` (all routes)
- **Bug:** Chat, triage, facility search, ambulance dispatch, facility registration — all unauthenticated.

### CRIT-15: Pharmacist Can Reactivate Dispensed Prescriptions
- **File:** `apps/pharmacy/app/api/prescriptions/route.ts` line 33
- **Bug:** API allows `status: "active"` — a dispensed/cancelled prescription can be silently reactivated.
- **Patient safety risk:** Double dispensing of medications.

### CRIT-16: Deactivated Users Can Still Authenticate
- **File:** `apps/pharmacy/lib/auth-options.ts` lines 20-22
- **Bug:** `authorize` checks role but never checks `user.active`. Fired pharmacists can still dispense drugs.

### CRIT-17: Facilities Dropdown Shows Admin Names, Not Hospital Names
- **File:** `apps/register/app/api/facilities/route.ts` line 8
- **Bug:** Queries `UserModel` instead of `FacilityModel`. Doctors see admin person names instead of hospital names during registration.

### CRIT-18: Superadmin Control API Leaks All User MPINs
- **File:** `apps/superadmin/app/api/control/route.ts` lines 38, 94
- **Bug:** Aggregate projection includes `mpin: 1`. Response returns `adminMpin` field. All users' login credentials exposed.

### CRIT-19: Superadmin UI Displays All User MPINs in Plaintext
- **File:** `apps/superadmin/app/page.tsx` lines 186, 286
- **Bug:** `MPIN {f.adminMpin}` and `MPIN {u.mpin}` rendered in browser DOM.

### CRIT-20: bcryptjs Not Installed in Register App
- **File:** `apps/register/model/User.ts` line 2
- **Bug:** `import bcrypt from "bcryptjs"` but package not in `package.json`. Password hashing will crash at runtime.

### CRIT-21: Ward Name Uniqueness is Global, Not Per-Facility
- **File:** `apps/hospital_terminal/model/Ward.ts` line 24
- **Bug:** `name: { unique: true }` prevents "ICU" at hospital A from existing if hospital B also has "ICU".
- **Fix:** Compound unique index on `{ facilityId, name }`.

### CRIT-22: Auto-Allocate Finds Beds Across ALL Facilities
- **File:** `apps/hospital_terminal/app/api/allocator/route.ts` line 21
- **Bug:** `Bed.findOne({status:"available"})` has no `facilityId` filter. Bed from Hospital A assigned to patient from Hospital B.

---

## 4. High Severity Bugs

### HIGH-01: Shifts API Has No Auth
- **File:** `apps/hospital_terminal/app/api/shifts/route.ts` lines 6-37
- **Bug:** Both GET and POST have no session check. Anyone can read/create shifts.

### HIGH-02: Facilities API Returns Global Data Without Auth
- **File:** `apps/hospital_terminal/app/api/facilities/route.ts` lines 12-113
- **Bug:** Returns all facility data including aggregated stats. No auth check.

### HIGH-03: Ward Transfer Not Atomic
- **File:** `apps/hospital_terminal/app/api/allocator/transfer/route.ts` lines 30-38
- **Bug:** Two separate `save()` calls without transaction. If second fails, patient freed from old bed but not placed in new bed.

### HIGH-04: Raw Body Injection in Case Creation
- **File:** `apps/hospital_terminal/app/api/cases/route.ts` line 111
- **Bug:** `CaseFileModel.create({...body})` spreads raw request body. Attacker can set `_id`, `contentHash`, `revision`.

### HIGH-05: Raw Body Injection in Patient Update
- **File:** `apps/hospital_terminal/app/api/patients/[id]/route.ts` line 73
- **Bug:** `findByIdAndUpdate(id, body)` passes raw body. Users can overwrite `facilityId`, `assigned`, `bedId`.

### HIGH-06: Raw Body Injection in Appointment Update
- **File:** `apps/hospital_terminal/app/api/appointments/[id]/route.ts` line 24
- **Bug:** Same pattern — raw body passed to `findByIdAndUpdate`.

### HIGH-07: MPINs Stored in Plaintext
- **File:** `apps/hospital_terminal/model/User.ts` lines 88-93
- **Bug:** `pre("save")` hook only hashes `password`, not `mpin`. MPINs are stored as plaintext.

### HIGH-08: MPINs Returned in API Responses
- **File:** `apps/hospital_terminal/model/User.ts` lines 101-105
- **Bug:** `toJSON` removes `password` but NOT `mpin`. Serialized documents expose MPINs.

### HIGH-09: No Facility-Level Data Scoping in Pharmacy
- **File:** `apps/pharmacy/app/api/prescriptions/route.ts` lines 22-23
- **Bug:** Fetches ALL prescriptions globally. Pharmacist at Hospital A sees Hospital B's prescriptions.

### HIGH-10: No Confirmation Dialog Before Dispensing
- **File:** `apps/pharmacy/app/page.tsx` lines 129-134
- **Bug:** Clicking "Dispense" immediately fires API call with zero confirmation. Patient safety risk.

### HIGH-11: Any Pharmacist Can Update Any Prescription
- **File:** `apps/pharmacy/app/api/prescriptions/route.ts` lines 36-38
- **Bug:** No ownership or facility check on PATCH. Any pharmacist can modify any prescription.

### HIGH-12: Network Error Causes Infinite Loading (Pharmacy)
- **File:** `apps/pharmacy/app/page.tsx` lines 16-23
- **Bug:** If `fetch()` throws, `setLoading(false)` is never reached. Page stuck on "Loading..." forever.

### HIGH-13: Network Error on PATCH = Silent Failure (Pharmacy)
- **File:** `apps/pharmacy/app/page.tsx` lines 35-48
- **Bug:** No try/catch around PATCH fetch. Pharmacist gets no feedback on dispense failure.

### HIGH-14: No Error Handling on `req.json()` (Register)
- **File:** `apps/register/app/api/register/doctor/route.ts` line 10
- **Bug:** Malformed JSON body causes unhandled 500 error.

### HIGH-15: MPIN Uniqueness is Global, Not Per-Facility
- **File:** `apps/register/app/api/register/doctor/route.ts` line 20
- **Bug:** MPIN checked globally. Hospital A's admin using "1234" blocks all hospitals from using "1234".

### HIGH-16: No Duplicate Hospital Registration Check
- **File:** `apps/register/app/api/register/hospital/route.ts` lines 17-20
- **Bug:** Same hospital can be registered 100 times with different admin MPINs.

### HIGH-17: No Duplicate Doctor Registration Check
- **File:** `apps/register/app/api/register/doctor/route.ts` lines 12-23
- **Bug:** Same doctor can register multiple times at same facility.

### HIGH-18: `selectFacility()` Missing URL Fallback
- **File:** `apps/ai-chat/lib/ai-engine.ts` line 253
- **Bug:** Uses `fetchJson` directly without `fetchWithFallback()` for doubled-prefix routing.

### HIGH-19: `generateReferral()` Missing URL Fallback
- **File:** `apps/ai-chat/lib/ai-engine.ts` line 259
- **Bug:** Same issue — no fallback for doubled-prefix routing.

### HIGH-20: `listAppointments()`/`cancelAppointment()` Missing URL Fallback
- **File:** `apps/ai-chat/lib/ai-engine.ts` lines 280, 288
- **Bug:** Same issue.

### HIGH-21: No Rate Limiting on Any Login Endpoint
- **Files:** All 6 `lib/auth-options.ts` files
- **Bug:** MPIN-only auth with no rate limiting. 4-digit MPIN = 10,000 combinations, brute-forceable in seconds.

### HIGH-22: 30-Day Session Token Lifetime
- **Files:** All 6 `lib/auth-options.ts` files
- **Bug:** `maxAge: 30 * 24 * 60 * 60`. Stolen token valid for a month.

### HIGH-23: No CSRF Protection on Any Portal
- **Files:** All 6 `next.config.ts` files (empty configs)
- **Bug:** No CSRF tokens on state-changing API routes.

### HIGH-24: No CORS Configuration on Any Portal
- **Files:** All 6 `next.config.ts` files
- **Bug:** API routes accessible cross-origin from any domain.

### HIGH-25: Referral Token Uses Same Secret for Signing and Service Auth
- **Files:** `apps/hospital_terminal/lib/referral-token.ts` line 36, `services/ai-engine/core/integration.py` line 294
- **Bug:** Single secret compromised = both signing and auth channels compromised.

### HIGH-26: Referral Verify Endpoint is Public (No Auth)
- **File:** `apps/hospital_terminal/app/api/swasthcare/referral/verify/route.ts` line 4
- **Bug:** Anyone with leaked secret can verify/forge referral tokens.

### HIGH-27: Arbitrary Code Execution via `exec()`
- **File:** `services/ai-engine/ml/triage_engine.py` lines 35, 56-63
- **Bug:** Data files loaded via `exec(compile(code))`. If files are tampered with, arbitrary code runs.

### HIGH-28: Staff Password Reset Has No Validation
- **File:** `services/ai-engine/api/admin.py` lines 18-20, 57-86
- **Bug:** `new_password: str` with no minimum length. Admin can set 1-character password.

### HIGH-29: Race Condition in Global State Mutation
- **File:** `services/ai-engine/api/admin.py` line 97
- **Bug:** `settings.ambulance_rate_per_km = update.rate_per_km` mutates global singleton. Not thread-safe.

### HIGH-30: Unbounded In-Memory Storage in Flask
- **File:** `services/ai-engine/flask_app.py` lines 191-192, 344-348
- **Bug:** `SESSIONS` and `REGISTRATIONS` dicts grow without limits. Memory exhaustion DoS.

### HIGH-31: Flask Session Data Exposed Without Auth
- **File:** `services/ai-engine/flask_app.py` lines 420-427
- **Bug:** `GET /api/v1/chat/session/<session_id>` returns full session data. No auth.

### HIGH-32: ProxyHeadersMiddleware Trusts All Hosts
- **File:** `services/ai-engine/app/main.py` line 86
- **Bug:** `trusted_hosts="*"` allows header spoofing.

### HIGH-33: No Auth on Server Actions (Facilities)
- **File:** `apps/hospital_terminal/app/admin/facilities/actions.ts` lines 11-58
- **Bug:** `addFacility`, `removeFacility`, `resetMpin`, `removeDoctor` have NO auth checks.

### HIGH-34: Patient DELETE Has No Role Check
- **File:** `apps/hospital_terminal/app/api/patients/[id]/route.ts` lines 95-137
- **Bug:** Any authenticated user (including `patient` role) can delete ANY patient record.

---

## 5. Medium Severity Bugs

### MED-01: Session Error Silently Proceeds Without Scoping
- **File:** `apps/hospital_terminal/app/api/cases/route.ts` line 38
- **Bug:** `.catch(() => null)` on `getServerSession` — non-patients proceed unauthenticated.

### MED-02: Same Pattern in Prescriptions
- **File:** `apps/hospital_terminal/app/api/prescriptions/route.ts` line 34

### MED-03: Same Pattern in Test Reports
- **File:** `apps/hospital_terminal/app/api/test-reports/route.ts` lines 35-55

### MED-04: Prescription PUT Only Checks Status
- **File:** `apps/hospital_terminal/app/api/prescriptions/[id]/route.ts` lines 26-27
- **Bug:** PUT only validates `body.status`. Changes to medications, notes silently dropped.

### MED-05: Dashboard Shows Global Stats
- **File:** `apps/hospital_terminal/app/dashboard/page.tsx` lines 26-33
- **Bug:** No facility scoping. Lab techs see irrelevant data.

### MED-06: Weekly Roster Limited to 5 Doctors
- **File:** `apps/hospital_terminal/app/shifts/page.tsx` line 159
- **Bug:** `doctors.slice(0, 5)` — more than 5 doctors are invisible.

### MED-07: Settings "Save" Button Does Nothing
- **File:** `apps/hospital_terminal/app/settings/page.tsx` line 27
- **Bug:** "Save Changes" button has no onClick handler.

### MED-08: Patients Page Uses Native `alert()`
- **File:** `apps/hospital_terminal/app/patients/page.tsx` lines 94, 117, 123
- **Bug:** Uses `alert()` instead of custom `notify()` system.

### MED-09: Appointment Type "checkup" Fails Validation
- **File:** `apps/hospital_terminal/app/appointments/page.tsx` line 319
- **Bug:** `<option value="checkup">` but model enum doesn't include "checkup".

### MED-10: Shift Date Comparison is Broken
- **File:** `apps/hospital_terminal/app/appointments/page.tsx` line 109
- **Bug:** `shifts.filter(s => s.date === date)` compares Date object to string. Never matches.

### MED-11: Appointment Date Matching is Fragile
- **File:** `apps/hospital_terminal/app/appointments/page.tsx` line 108
- **Bug:** `a.dateTime?.includes(date)` — string inclusion for date matching. Timezone issues.

### MED-12: Bed Allocation Not Facility-Scoped
- **File:** `apps/hospital_terminal/app/patients/page.tsx` lines 127-140
- **Bug:** `openAllocate` fetches `/api/beds` without facility filter.

### MED-13: Doctor Workflow Has No Error Handling
- **File:** `apps/hospital_terminal/app/doctor/workflow/page.tsx` lines 30-43
- **Bug:** `fetchData` has no try-catch. Failed fetches leave stale state.

### MED-14: Prescription Submission Silently Swallows Errors
- **File:** `apps/hospital_terminal/app/doctor/prescriptions/page.tsx` lines 180-197
- **Bug:** `handleSubmit` never checks `res.ok`.

### MED-15: Test Report Submission Silently Swallows Errors
- **File:** `apps/hospital_terminal/app/doctor/test-reports/page.tsx` lines 119-133
- **Bug:** Same as MED-14.

### MED-16: Intake Assigns Patient ID as Doctor ID
- **File:** `apps/hospital_terminal/app/api/swasthcare/intake/route.ts` line 116
- **Bug:** `doctorId: doctor?._id || newPatient._id` — patient's ID used as doctor ID.

### MED-17: Allocate Uses Patient as Doctor
- **File:** `apps/hospital_terminal/app/api/swasthcare/allocate/route.ts` line 80
- **Bug:** Same as MED-16.

### MED-18: Notification Badge Class Undefined
- **File:** `apps/hospital_terminal/app/notifications/page.tsx` line 10
- **Bug:** `mc-badge mc-badge-l2` is not defined.

### MED-19: Middleware Missing Route Protections
- **File:** `apps/hospital_terminal/middleware.ts` lines 39-67
- **Bug:** Only protects `/admin`, `/super-admin`, `/lab`, `/clinic`, `/allocator`, `/doctor`. Missing `/shifts`, `/patients`, `/appointments`, `/settings`, `/notifications`.

### MED-20: Wards POST Inconsistent Auth
- **File:** `apps/hospital_terminal/app/api/wards/route.ts` (POST handler)
- **Bug:** POST checks `isAdmin(session)` but GET uses `hasPermission`. Inconsistent.

### MED-21: No Input Sanitization (Register)
- **File:** `apps/register/app/api/register/*/route.ts`
- **Bug:** String inputs stored as-is. Stored XSS risk.

### MED-22: MPIN Stored/Returned as Plaintext (Register)
- **File:** `apps/register/app/api/register/doctor/route.ts` line 44
- **Bug:** API response includes `mpin: user.mpin`.

### MED-23: NaN Stored from Numeric Fields
- **File:** `apps/register/app/register/hospital/page.tsx` line 141
- **Bug:** `Number("abc")` = `NaN` stored in database.

### MED-24: No MPIN Format Validation
- **Files:** All registration API routes and pages
- **Bug:** No min/max length. MPIN="1" is valid.

### MED-25: Error Messages Not Styled (Register)
- **Files:** `apps/register/app/register/*/page.tsx`
- **Bug:** Error messages rendered as plain bold text instead of alert styling.

### MED-26: Custom Lists Allow Duplicates
- **Files:** `apps/register/app/register/*/page.tsx`
- **Bug:** Can add "English" three times to languages list.

### MED-27: Hardcoded localhost URLs (All Apps)
- **Files:** All `layout.tsx` files, multiple page files
- **Bug:** `http://localhost:3001`, `http://localhost:3000/login` etc. Break in production.

### MED-28: Empty NextAuth Directory
- **File:** `apps/register/app/api/auth/[...nextauth]/`
- **Bug:** Directory exists but contains no route handler.

### MED-29: No Phone/Email Validation
- **Files:** All registration API routes
- **Bug:** Phone/email stored as free-text. No format validation.

### MED-30: Medication Instructions Not Displayed (Pharmacy)
- **File:** `apps/pharmacy/app/page.tsx` lines 111-125
- **Bug:** `instructions` field hidden from pharmacist view.

### MED-31: No Button Disable During Async (Pharmacy)
- **File:** `apps/pharmacy/app/page.tsx` lines 35-48, 129
- **Bug:** No loading state. Double-click race condition possible.

### MED-32: Password Not `select:false` (Pharmacy)
- **File:** `apps/pharmacy/model/User.ts` lines 31-33
- **Bug:** `.lean()` queries bypass `toJSON` — password hash can leak.

### MED-33: No Pagination in Pharmacy GET
- **File:** `apps/pharmacy/app/api/prescriptions/route.ts` line 23
- **Bug:** Returns max 200 prescriptions. Older ones invisible.

### MED-34: No Index on `status` Field
- **File:** `apps/pharmacy/model/Prescription.ts` lines 83-85
- **Bug:** Primary query pattern has no index.

### MED-35: Unused Secret in Pharmacy .env
- **File:** `apps/pharmacy/.env` line 5
- **Bug:** `SWASTHARA_API_SECRET` defined but never used.

### MED-36: Overview Stats Not Facility-Scoped (Hub)
- **File:** `apps/hub/app/api/overview/route.ts` lines 24-31
- **Bug:** All `countDocuments({})` calls have no facility filter.

### MED-37: No try/catch in Hub Overview API
- **File:** `apps/hub/app/api/overview/route.ts` lines 24-36
- **Bug:** Unhandled 500 on database failure.

### MED-38: No try/catch in Hub Staff API
- **File:** `apps/hub/app/api/staff/route.ts` lines 53-152
- **Bug:** POST/PATCH/DELETE have no error handling.

### MED-39: No Rate Limiting on Hub Login
- **File:** `apps/hub/lib/auth-options.ts`
- **Bug:** MPIN brute-force possible.

### MED-40: MPIN Stored/Displayed in Plaintext (Hub)
- **File:** `apps/hub/app/hr/page.tsx` line 162
- **Bug:** `MPIN {u.mpin}` rendered in staff list.

### MED-41: No Input Length Limit on Chat
- **File:** `apps/ai-chat/app/chat/page.tsx` line 74
- **Bug:** No max message length. Megabytes of text can be sent.

### MED-42: No Error Handling in Hub Overview
- **File:** `apps/hub/app/api/overview/route.ts`
- **Bug:** `Promise.all` with no try-catch.

### MED-43: `unsafe-inline` in CSP
- **File:** `services/ai-engine/middleware/security.py` line 25
- **Bug:** Weakens XSS protection.

### MED-44: HMAC JWT Dual-Use
- **Files:** `flask_app.py` lines 194-213, `config.py` line 28
- **Bug:** Same secret for signing and service auth.

### MED-45: Ambulance Never Returns to Available
- **File:** `services/ai-engine/services/facility_service.py` line 229
- **Bug:** After dispatch, ambulance permanently stays "dispatched".

### MED-46: In-Memory Session Cache Never Evicts
- **File:** `services/ai-engine/services/chat_manager.py` line 27
- **Bug:** Unbounded cache grows forever.

### MED-47: Error Messages Leak Internal Details
- **File:** `services/ai-engine/api/chat.py` line 25
- **Bug:** `detail=str(e)` exposes internals.

### MED-48: No Input Validation on Registration
- **File:** `services/ai-engine/api/registration.py` line 12
- **Bug:** `Dict[str, Any]` with no Pydantic schema.

---

## 6. Low Severity Bugs

### LOW-01: Registration Link Hardcoded to localhost:3002
- **File:** `apps/hospital_terminal/app/login/page.tsx` line 146

### LOW-02: dbConnect Promise Cache Never Resets on Failure
- **Files:** All `lib/dbConnect.ts` files line 30-43

### LOW-03: auto-assign Makes 168 Individual DB Queries
- **File:** `apps/hospital_terminal/lib/auto-assign.ts` lines 58-77

### LOW-04: Redundant contentHash Index
- **File:** `apps/hospital_terminal/model/CaseFile.ts` line 126

### LOW-05: Missing facilityId Index on Shift Model
- **File:** `apps/hospital_terminal/model/Shift.ts` lines 69-71

### LOW-06: Appointment Form Missing facilityId
- **File:** `apps/hospital_terminal/app/appointments/page.tsx` lines 131-143

### LOW-07: No Status Validation on Appointment PUT
- **File:** `apps/hospital_terminal/app/api/appointments/[id]/route.ts` lines 26-27

### LOW-08: `startDate`/`endDate` Not Displayed (Pharmacy)
- **File:** `apps/pharmacy/app/page.tsx` line 108

### LOW-09: Empty Medications Shows Blank Table
- **File:** `apps/pharmacy/app/page.tsx` lines 110-126

### LOW-10: Array Index as React Key
- **File:** `apps/pharmacy/app/page.tsx` line 117

### LOW-11: No MPIN Format Hint on Login
- **File:** `apps/pharmacy/app/login/page.tsx` lines 36-44

### LOW-12: 30-Day Session Too Long for Pharmacy
- **File:** `apps/pharmacy/lib/auth-options.ts` line 48

### LOW-13: No ObjectId Validation on PATCH
- **File:** `apps/pharmacy/app/api/prescriptions/route.ts` lines 32-33

### LOW-14: No Optimistic Locking on Updates
- **File:** `apps/pharmacy/app/api/prescriptions/route.ts` line 37

### LOW-15: "Login" Shown When Authenticated
- **File:** `apps/pharmacy/app/layout.tsx` lines 16-19

### LOW-16: Schema Mismatch Between Apps
- **File:** `apps/pharmacy/model/Prescription.ts`

### LOW-17: Session ID Uses `Math.random()`
- **Files:** `apps/ai-chat/lib/ai-engine.ts` line 95, `apps/hospital_terminal/lib/ai-engine.ts` line 95

### LOW-18: IP Fallback Has No Timeout
- **File:** `apps/ai-chat/lib/ai-engine.ts` lines 416-437

### LOW-19: watchPosition Error Silently Swallowed
- **File:** `apps/ai-chat/lib/ai-engine.ts` line 389

### LOW-20: Markdown Renderer Missing Links/Code
- **File:** `apps/ai-chat/lib/ai-engine.ts` lines 103-114

### LOW-21: No error.tsx Route Boundaries
- **Files:** All apps

### LOW-22: Hub Login Shows Same Error for All Failures
- **File:** `apps/hub/app/login/page.tsx` lines 22-23

### LOW-23: Hub HR Link Uses `<a>` Instead of `<Link>`
- **File:** `apps/hub/app/page.tsx` line 7

---

## 7. Role-Based Bug Impact Matrix

| Bug Category | Doctor | Pharmacist | Lab Tech | Patient | Admin | HR | Receptionist |
|---|---|---|---|---|---|---|---|
| Broken appointment time slots | **HIGH** | - | - | - | - | - | **HIGH** |
| Prescription submit fails silently | **HIGH** | - | - | - | - | - | - |
| Dashboard shows global stats | **MED** | - | **MED** | - | **MED** | **MED** | - |
| Shift roster limited to 5 | **MED** | - | - | - | **MED** | **HIGH** | - |
| MPINs exposed in UI/API | - | - | - | - | **CRIT** | **CRIT** | - |
| No auth on bed allocation | - | - | - | - | **CRIT** | - | **CRIT** |
| Pharmacy sees all facilities' Rx | - | **HIGH** | - | - | - | - | - |
| Deactivated users can login | - | **CRIT** | - | - | - | - | - |
| Reactivate dispensed Rx | - | **CRIT** | - | **HIGH** | - | - | - |
| No confirmation on dispense | - | **HIGH** | - | - | - | - | - |
| Network error = infinite load | - | **HIGH** | - | - | - | - | - |
| Emergency mode doesn't work | - | - | - | **CRIT** | - | - | - |
| No input validation (register) | - | - | - | **MED** | - | - | **MED** |
| Cross-facility data leak | **MED** | **HIGH** | **MED** | - | **MED** | **MED** | **MED** |

---

## 8. Top 10 Fixes by User Impact

| Priority | Bug | Impact | Effort |
|---|---|---|---|
| 1 | Rotate ALL leaked secrets | Prevents full platform compromise | Low |
| 2 | Set `BYPASS_AUTH=false` | Enables actual authentication | Low |
| 3 | Add auth to all unprotected API routes | Stops unauthenticated data access | Medium |
| 4 | Fix bed allocation race conditions | Prevents double-booking patients | Medium |
| 5 | Fix appointment time slot filtering | Doctors can see available times | Low |
| 6 | Add error feedback to prescription submission | Doctors know when submission fails | Low |
| 7 | Scope all queries by facilityId | Stops cross-hospital data leakage | Medium |
| 8 | Hash MPINs and stop returning them | Protects all user credentials | Medium |
| 9 | Add confirmation dialogs for destructive actions | Prevents accidental data loss | Low |
| 10 | Add CSRF/CORS protection | Prevents cross-origin attacks | Medium |

---

*Report generated by automated code audit. All file paths are relative to the project root.*
