import mongoose from "mongoose"
import CaseFileModel from "@/model/CaseFile"
import CaseFieldAuditModel, { type CaseAuditedField } from "@/model/CaseFieldAudit"
import { appendCaseEvent, type EventActor } from "@/lib/case-events"
import { computeCaseContentHash, contentOf, CASE_HASH_VERSION } from "@/lib/case-hash"
import type { CaseEventType } from "@/model/CaseEvent"

// Generic engine behind the independently updateable case-file section
// resources (PATCH /api/cases/[id]/diagnosis, /symptoms, /notes, ...).
// Each section update: validates only its own fields, enforces optimistic
// concurrency via expectedRevision, recomputes the content hash, bumps the
// revision, appends to the updateable per-field audit trail, and appends an
// immutable event. Sections never touch each other.

export interface SectionPatchResult {
  caseFile: any
  revision: number
  contentHash: string
  possibleDuplicateOf?: string
}

function cleanStr(v: unknown, max: number): string {
  const s = String(v ?? "").trim()
  if (s.length > max) throw new Error(`Value exceeds ${max} characters.`)
  return s
}

function cleanStrArray(v: unknown, maxItems = 100, maxLen = 200): string[] {
  const arr = Array.isArray(v) ? v : [v]
  const out = arr.map((x) => cleanStr(x, maxLen)).filter((x) => x.length > 0)
  if (out.length > maxItems) throw new Error(`Too many items (max ${maxItems}).`)
  return [...new Set(out)]
}

function applyArrayOps(current: string[], body: any, maxItems = 100, maxLen = 200): string[] {
  if (Array.isArray(body?.add) || Array.isArray(body?.remove)) {
    const add = Array.isArray(body.add) ? cleanStrArray(body.add, maxItems, maxLen) : []
    const remove = new Set(Array.isArray(body.remove) ? cleanStrArray(body.remove, maxItems, maxLen) : [])
    return [...new Set([...current.filter((x) => !remove.has(x)), ...add])].slice(0, maxItems)
  }
  if (body?.value !== undefined || body?.symptoms !== undefined || body?.allergies !== undefined) {
    const raw = body.value ?? body.symptoms ?? body.allergies
    return cleanStrArray(raw, maxItems, maxLen)
  }
  throw new Error("Provide a replacement array (value) or incremental ops (add/remove).")
}

const VITALS_KEYS = ["temperature", "bloodPressure", "heartRate", "respiratoryRate", "oxygenSaturation"] as const

const GENERAL_INFO_KEYS = ["age", "heightCm", "weightKg"] as const

// Per-visit general information (age/height/weight). Partial merge like
// vitals: only supplied keys change, null/"" clears a key. bmi is derived
// by the CaseFile pre-save hook, never accepted directly.
function applyGeneralInfo(current: any, body: any): Record<string, any> {
  const patch = body?.generalInfo ?? body?.value ?? body
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    throw new Error("Provide a generalInfo object.")
  }
  const next: Record<string, any> = { ...(current || {}) }
  delete next.bmi
  for (const k of Object.keys(patch)) {
    if (!(GENERAL_INFO_KEYS as readonly string[]).includes(k)) {
      throw new Error(`Unknown generalInfo key "${k}".`)
    }
    const v = (patch as any)[k]
    if (v === null || v === undefined || v === "") {
      delete next[k]
      continue
    }
    const n = Number(v)
    if (!Number.isFinite(n)) throw new Error(`generalInfo key "${k}" must be a number.`)
    if (k === "age" && (n < 0 || n > 150)) throw new Error("Age must be between 0 and 150.")
    if (k === "heightCm" && (n < 20 || n > 300)) throw new Error("Height must be between 20 and 300 cm.")
    if (k === "weightKg" && (n < 0.5 || n > 1000)) throw new Error("Weight must be between 0.5 and 1000 kg.")
    next[k] = n
  }
  return next
}
function applyVitals(current: any, body: any): Record<string, any> {
  const patch = body?.vitals ?? body?.value ?? body
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    throw new Error("Provide a vitals object.")
  }
  const next: Record<string, any> = { ...(current || {}) }
  for (const k of Object.keys(patch)) {
    if (!(VITALS_KEYS as readonly string[]).includes(k)) {
      throw new Error(`Unknown vitals key "${k}".`)
    }
    const v = (patch as any)[k]
    if (v === null || v === undefined || v === "") {
      delete next[k]
      continue
    }
    if (k === "temperature" || k === "heartRate" || k === "respiratoryRate" || k === "oxygenSaturation") {
      const n = Number(v)
      if (!Number.isFinite(n)) throw new Error(`Vitals key "${k}" must be a number.`)
      next[k] = n
    } else {
      next[k] = cleanStr(v, 50)
    }
  }
  return next
}

// Section definitions: which audited field(s) they write and which event they emit.
export const SECTION_DEFS: Record<
  string,
  { fields: CaseAuditedField[]; event: CaseEventType; apply: (c: any, body: any) => void }
> = {
  diagnosis: {
    fields: ["diagnosis"],
    event: "case.section_updated",
    apply: (c, body) => {
      const v = body?.diagnosis ?? body?.value
      const s = cleanStr(v, 2000)
      if (!s) throw new Error("Diagnosis is required.")
      c.diagnosis = s
    },
  },
  symptoms: {
    fields: ["symptoms"],
    event: "case.section_updated",
    apply: (c, body) => {
      c.symptoms = applyArrayOps(c.symptoms || [], body)
    },
  },
  notes: {
    fields: ["notes"],
    event: "case.section_updated",
    apply: (c, body) => {
      c.notes = cleanStr(body?.notes ?? body?.value ?? "", 5000)
    },
  },
  allergies: {
    fields: ["allergies"],
    event: "case.section_updated",
    apply: (c, body) => {
      c.allergies = applyArrayOps(c.allergies || [], body)
    },
  },
  generalInfo: {
    fields: ["generalInfo"],
    event: "case.section_updated",
    apply: (c, body) => {
      c.generalInfo = applyGeneralInfo(c.generalInfo, body)
      c.markModified("generalInfo")
    },
  },
  vitals: {
    fields: ["vitals"],
    event: "case.section_updated",
    apply: (c, body) => {
      c.vitals = applyVitals(c.vitals, body)
      c.markModified("vitals")
    },
  },
  status: {
    fields: ["status"],
    event: "case.status_changed",
    apply: (c, body) => {
      const s = cleanStr(body?.status ?? body?.value ?? "", 20)
      if (!["active", "closed", "followup"].includes(s)) {
        throw new Error('Status must be one of "active", "closed", "followup".')
      }
      c.status = s
      if (body?.followUpDate !== undefined) {
        c.followUpDate = body.followUpDate ? new Date(body.followUpDate) : undefined
        if (body.followUpDate && Number.isNaN(+c.followUpDate)) throw new Error("Invalid followUpDate.")
      }
    },
  },
}

// Append to the updateable per-field audit trail. Backfills a legacy baseline
// entry when the case predates the audit system.
export async function recordFieldChange(args: {
  caseFile: any
  field: CaseAuditedField
  oldValue: any
  newValue: any
  actor?: EventActor
  reason?: string
  revision: number
}): Promise<void> {
  const { caseFile, field, newValue, revision } = args
  const actorId = args.actor?.id !== undefined && args.actor?.id !== null ? String(args.actor.id) : undefined
  const actorName = args.actor?.name !== undefined && args.actor?.name !== null ? String(args.actor.name) : undefined
  const existing = await CaseFieldAuditModel.findOne({ caseFileId: caseFile._id, field })
  const entry = {
    value: newValue,
    changedBy: actorId,
    changedByName: actorName,
    changedAt: new Date(),
    reason: args.reason ? cleanStr(args.reason, 500) : undefined,
    revision,
  }
  if (!existing) {
    await CaseFieldAuditModel.create({
      caseFileId: caseFile._id,
      patientId: caseFile.patientId,
      field,
      currentValue: newValue,
      currentRevision: revision,
      history: [
        { value: args.oldValue, changedBy: "system", changedByName: "Pre-audit baseline", changedAt: caseFile.createdAt || new Date(), revision: revision - 1 },
        entry,
      ],
    })
    return
  }
  await CaseFieldAuditModel.updateOne(
    { _id: existing._id },
    { $set: { currentValue: newValue, currentRevision: revision }, $push: { history: entry } }
  )
}

export function snapshotField(caseFile: any, field: CaseAuditedField): any {
  if (field === "status") {
    return { status: caseFile.status, followUpDate: caseFile.followUpDate ?? null }
  }
  const v = caseFile[field]
  return v === undefined ? null : JSON.parse(JSON.stringify(v))
}

export async function patchCaseSection(args: {
  caseId: string
  section: string
  body: any
  actor?: EventActor
}): Promise<SectionPatchResult> {
  const def = SECTION_DEFS[args.section]
  if (!def) throw new Error(`Unknown section "${args.section}".`)
  if (!mongoose.Types.ObjectId.isValid(args.caseId)) throw new Error("Invalid case id.")

  const caseFile = await CaseFileModel.findById(args.caseId)
  if (!caseFile) {
    const err: any = new Error("Case file not found.")
    err.status = 404
    throw err
  }

  if (args.body?.expectedRevision !== undefined && args.body.expectedRevision !== null) {
    const expected = Number(args.body.expectedRevision)
    if (!Number.isInteger(expected)) throw new Error("expectedRevision must be an integer.")
    if (expected !== caseFile.revision) {
      const err: any = new Error(`Stale revision: expected ${expected}, current is ${caseFile.revision}. Refresh and retry.`)
      err.status = 409
      err.code = "STALE_REVISION"
      err.currentRevision = caseFile.revision
      throw err
    }
  }

  const before: Record<string, any> = {}
  for (const f of def.fields) before[f] = snapshotField(caseFile, f)

  def.apply(caseFile, args.body || {})

  const newHash = computeCaseContentHash(contentOf(caseFile))
  caseFile.contentHash = newHash
  caseFile.hashVersion = CASE_HASH_VERSION
  caseFile.revision = (caseFile.revision || 0) + 1
  await caseFile.save()

  const reason = typeof args.body?.reason === "string" ? args.body.reason : undefined
  for (const f of def.fields) {
    await recordFieldChange({
      caseFile,
      field: f,
      oldValue: before[f],
      newValue: snapshotField(caseFile, f),
      actor: args.actor,
      reason,
      revision: caseFile.revision,
    })
  }

  await appendCaseEvent({
    caseFileId: caseFile._id as mongoose.Types.ObjectId,
    patientId: caseFile.patientId,
    type: def.event,
    actor: args.actor,
    facilityId: (caseFile as any).facilityId,
    payload: {
      section: args.section,
      fields: def.fields,
      revision: caseFile.revision,
      contentHash: newHash,
      reason: reason ? cleanStr(reason, 500) : undefined,
    },
  })

  // Non-blocking hint: identical clinical content already on file for this patient.
  let possibleDuplicateOf: string | undefined
  const twin = await CaseFileModel.findOne({
    _id: { $ne: caseFile._id },
    patientId: caseFile.patientId,
    contentHash: newHash,
  }).select("_id")
  if (twin) possibleDuplicateOf = String(twin._id)

  return { caseFile, revision: caseFile.revision, contentHash: newHash, possibleDuplicateOf }
}
