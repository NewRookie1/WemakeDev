import crypto from "crypto"
import mongoose from "mongoose"
import CaseEventModel, { type CaseEventType } from "@/model/CaseEvent"

export const GENESIS_HASH = "GENESIS"

export interface EventActor {
  id?: unknown
  name?: unknown
  role?: unknown
}

function str(v: unknown): string {
  return v === undefined || v === null ? "" : String(v)
}

// Hash chain: every event commits to the previous event's hash, so deleting
// or reordering history is detectable via verifyEventChain.
export function computeEventHash(args: {
  prevHash: string
  seq: number
  caseFileId: unknown
  type: string
  payload: unknown
  createdAt: Date
}): string {
  const canonical = JSON.stringify({
    prevHash: args.prevHash,
    seq: args.seq,
    caseFileId: str(args.caseFileId),
    type: args.type,
    payload: args.payload ?? {},
    createdAt: args.createdAt.toISOString(),
  })
  return crypto.createHash("sha256").update(canonical, "utf8").digest("hex")
}

export async function appendCaseEvent(args: {
  caseFileId: mongoose.Types.ObjectId | string
  patientId: mongoose.Types.ObjectId | string
  type: CaseEventType
  actor?: EventActor
  facilityId?: unknown
  payload?: any
}): Promise<any> {
  const caseFileId =
    typeof args.caseFileId === "string"
      ? new mongoose.Types.ObjectId(args.caseFileId)
      : (args.caseFileId as mongoose.Types.ObjectId)
  const patientId =
    typeof args.patientId === "string"
      ? new mongoose.Types.ObjectId(args.patientId)
      : (args.patientId as mongoose.Types.ObjectId)

  // Retry on seq collision so concurrent writers to the same case stay safe.
  for (let attempt = 0; attempt < 5; attempt++) {
    const last = await CaseEventModel.findOne({ caseFileId }).sort({ seq: -1 }).select("seq hash").lean() as any
    const seq = (last?.seq ?? -1) + 1
    const prevHash = last?.hash ?? GENESIS_HASH
    const createdAt = new Date()
    const hash = computeEventHash({ prevHash, seq, caseFileId: String(caseFileId), type: args.type, payload: args.payload, createdAt })
    try {
      const created = await CaseEventModel.create({
        caseFileId,
        patientId,
        seq,
        type: args.type,
        actorId: str(args.actor?.id) || undefined,
        actorName: str(args.actor?.name) || undefined,
        actorRole: str(args.actor?.role) || undefined,
        facilityId: str(args.facilityId) || undefined,
        payload: args.payload ?? {},
        prevHash,
        hash,
        createdAt,
      })
      return created
    } catch (err: any) {
      if (err?.code === 11000 && attempt < 4) continue
      throw err
    }
  }
  throw new Error("Could not append case event after retries.")
}

export async function verifyEventChain(caseFileId: unknown): Promise<{
  valid: boolean
  checked: number
  brokenAtSeq?: number
}> {
  const events = await CaseEventModel.find({ caseFileId }).sort({ seq: 1 }).lean()
  let prev = GENESIS_HASH
  let expectedSeq = 0
  for (const e of events as any[]) {
    if (e.seq !== expectedSeq) return { valid: false, checked: events.length, brokenAtSeq: e.seq }
    const recomputed = computeEventHash({
      prevHash: prev,
      seq: e.seq,
      caseFileId: String(e.caseFileId),
      type: e.type,
      payload: e.payload,
      createdAt: new Date(e.createdAt),
    })
    if (recomputed !== e.hash || e.prevHash !== prev) {
      return { valid: false, checked: events.length, brokenAtSeq: e.seq }
    }
    prev = e.hash
    expectedSeq += 1
  }
  return { valid: true, checked: events.length }
}
