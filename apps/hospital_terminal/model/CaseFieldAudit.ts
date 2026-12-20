import mongoose from "mongoose"

// Updateable per-field audit trail for a case file.
//
// One document per (caseFileId, field). Unlike the immutable CaseEvent log,
// this record IS updated on every change: the new value becomes
// `currentValue` and the previous value is appended to `history`. It answers
// "what is the full change history of THIS field?" with a single read,
// while CaseEvent answers "what happened to this case, in order?" globally.
export const CASE_AUDITED_FIELDS = [
  "diagnosis",
  "symptoms",
  "notes",
  "allergies",
  "generalInfo",
  "vitals",
  "attachments",
  "status",
] as const

export type CaseAuditedField = (typeof CASE_AUDITED_FIELDS)[number]

export function isAuditedField(f: unknown): f is CaseAuditedField {
  return typeof f === "string" && (CASE_AUDITED_FIELDS as readonly string[]).includes(f)
}

interface IFieldHistoryEntry {
  value: any
  changedBy?: string
  changedByName?: string
  changedAt: Date
  reason?: string
  revision: number
}

export interface ICaseFieldAudit extends mongoose.Document {
  caseFileId: mongoose.Types.ObjectId
  patientId: mongoose.Types.ObjectId
  field: string
  currentValue: any
  currentRevision: number
  history: IFieldHistoryEntry[]
  createdAt: Date
  updatedAt: Date
}

const FieldHistorySchema = new mongoose.Schema<IFieldHistoryEntry>(
  {
    value: { type: mongoose.Schema.Types.Mixed },
    changedBy: String,
    changedByName: String,
    changedAt: { type: Date, default: Date.now },
    reason: String,
    revision: { type: Number, required: true },
  },
  { _id: false }
)

const CaseFieldAuditSchema = new mongoose.Schema<ICaseFieldAudit>(
  {
    caseFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CaseFile",
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    field: {
      type: String,
      enum: [...CASE_AUDITED_FIELDS],
      required: true,
    },
    currentValue: { type: mongoose.Schema.Types.Mixed },
    currentRevision: { type: Number, default: 0 },
    history: { type: [FieldHistorySchema], default: [] },
  },
  {
    timestamps: true,
  }
)

CaseFieldAuditSchema.index({ caseFileId: 1, field: 1 }, { unique: true })
CaseFieldAuditSchema.index({ patientId: 1 })

const CaseFieldAuditModel =
  mongoose.models.CaseFieldAudit ||
  mongoose.model<ICaseFieldAudit>("CaseFieldAudit", CaseFieldAuditSchema)

export default CaseFieldAuditModel
