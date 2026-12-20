import crypto from "crypto"

// Content hashing for case-file duplicate detection.
//
// A case file is no longer treated as one opaque blob: the hash covers only
// the clinical content sections (diagnosis, symptoms, notes, allergies,
// vitals). Identity / workflow fields (patient, doctor, facility, status,
// timestamps, ids) are deliberately excluded so the same clinical submission
// is recognised as a duplicate no matter who filed it or where.

export const CASE_HASH_VERSION = 2

export interface CaseClinicalContent {
  diagnosis?: unknown
  symptoms?: unknown
  notes?: unknown
  allergies?: unknown
  generalInfo?: unknown
  vitals?: unknown
}

function normStr(s: unknown): string {
  return String(s ?? "")
    .trim()
    .replace(/\s+/g, " ")
}

function normStrArray(v: unknown): string[] {
  const arr = Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v]
  return arr
    .map((x) => normStr(x))
    .filter((x) => x.length > 0)
    .sort()
}

function canonicalize(value: any): any {
  if (value === null || value === undefined) return null
  if (Array.isArray(value)) return value.map(canonicalize)
  if (typeof value === "object") {
    const out: Record<string, any> = {}
    for (const k of Object.keys(value).sort()) {
      if (value[k] === undefined) continue
      out[k] = canonicalize(value[k])
    }
    return out
  }
  if (typeof value === "string") return normStr(value)
  return value
}

// Normalise the clinical sections into a canonical shape before hashing so
// trivial differences (whitespace, symptom order, key order) don't change it.
export function canonicalCaseContent(input: CaseClinicalContent): Record<string, any> {
  const vitals = input.vitals && typeof input.vitals === "object" ? input.vitals : {}
  const cleanVitals: Record<string, any> = {}
  for (const [k, v] of Object.entries(vitals as Record<string, any>)) {
    if (v === undefined || v === null || v === "") continue
    cleanVitals[k] = typeof v === "string" ? normStr(v) : v
  }
  const general = input.generalInfo && typeof input.generalInfo === "object" ? input.generalInfo : {}
  const cleanGeneral: Record<string, any> = {}
  for (const [k, v] of Object.entries(general as Record<string, any>)) {
    if (v === undefined || v === null || v === "") continue
    cleanGeneral[k] = typeof v === "string" ? (Number.isFinite(Number(v)) ? Number(v) : normStr(v)) : v
  }
  return {
    allergies: normStrArray(input.allergies),
    diagnosis: normStr(input.diagnosis),
    generalInfo: canonicalize(cleanGeneral),
    notes: normStr(input.notes),
    symptoms: normStrArray(input.symptoms),
    vitals: canonicalize(cleanVitals),
  }
}

export function computeCaseContentHash(input: CaseClinicalContent): string {
  const canonical = canonicalCaseContent(input)
  return crypto.createHash("sha256").update(JSON.stringify(canonical), "utf8").digest("hex")
}

export function contentOf(doc: any): CaseClinicalContent {
  return {
    diagnosis: doc?.diagnosis,
    symptoms: doc?.symptoms,
    notes: doc?.notes,
    allergies: doc?.allergies,
    generalInfo: doc?.generalInfo,
    vitals: doc?.vitals,
  }
}
