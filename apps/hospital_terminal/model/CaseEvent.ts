import mongoose from "mongoose"

// Immutable append-only event log for a case file.
//
// Events are NEVER updated or deleted: there are no PUT/PATCH/DELETE API
// routes for them, and the schema hooks below reject any update/remove
// operation at the ORM layer too. Each event links to the previous event's
// hash (hash chain), so tampering with history breaks verification
// (see lib/case-events.ts verifyEventChain).
export const CASE_EVENT_TYPES = [
  "case.created",
  "case.section_updated",
  "case.status_changed",
  "case.attachment_added",
  "case.attachment_removed",
  "case.duplicate_blocked",
  "case.duplicate_override",
] as const

export type CaseEventType = (typeof CASE_EVENT_TYPES)[number]

export interface ICaseEvent extends mongoose.Document {
  caseFileId: mongoose.Types.ObjectId
  patientId: mongoose.Types.ObjectId
  seq: number
  type: string
  actorId?: string
  actorName?: string
  actorRole?: string
  facilityId?: string
  payload: any
  prevHash: string
  hash: string
  createdAt: Date
}

const CaseEventSchema = new mongoose.Schema<ICaseEvent>(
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
    seq: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: [...CASE_EVENT_TYPES],
      required: true,
    },
    actorId: String,
    actorName: String,
    actorRole: String,
    facilityId: String,
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    prevHash: { type: String, required: true },
    hash: { type: String, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
)

CaseEventSchema.index({ caseFileId: 1, seq: 1 }, { unique: true })
CaseEventSchema.index({ patientId: 1 })
CaseEventSchema.index({ hash: 1 })

// Belt-and-braces immutability: reject any in-place mutation or removal
// attempted through the ORM, so history can only ever be appended to.
const immutableError = () => new Error("CaseEvent records are immutable and cannot be modified or deleted.")

CaseEventSchema.pre("updateOne", function () {
  throw immutableError()
})
CaseEventSchema.pre("updateMany", function () {
  throw immutableError()
})
CaseEventSchema.pre("findOneAndUpdate", function () {
  throw immutableError()
})
CaseEventSchema.pre("findOneAndReplace", function () {
  throw immutableError()
})
CaseEventSchema.pre("replaceOne", function () {
  throw immutableError()
})
CaseEventSchema.pre("deleteOne", { document: false, query: true }, function () {
  throw immutableError()
})
CaseEventSchema.pre("deleteMany", { document: false, query: true }, function () {
  throw immutableError()
})
CaseEventSchema.pre("findOneAndDelete", function () {
  throw immutableError()
})

const CaseEventModel =
  mongoose.models.CaseEvent ||
  mongoose.model<ICaseEvent>("CaseEvent", CaseEventSchema)

export default CaseEventModel
