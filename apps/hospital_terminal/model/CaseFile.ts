import mongoose from "mongoose"

export interface ICaseFile extends mongoose.Document {
  patientId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "Patient"
  }
  patientName: string
  doctorId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
  }
  facilityId: string
  facilityName?: string
  facilityType?: string
  doctorName: string
  diagnosis: string
  symptoms?: string[]
  notes?: string
  attachments?: {
    name: string
    url: string
    type: string
    uploadedAt: Date
  }[]
  allergies?: string[]
  // Per-visit snapshot of general information (age/height/weight). Stored on
  // the case — not just on the shared Patient record — so each visit keeps
  // its own independently updateable, audited values. bmi is derived.
  generalInfo?: {
    age?: number
    heightCm?: number
    weightKg?: number
    bmi?: number
  }
  vitals?: {
    temperature?: number
    bloodPressure?: string
    heartRate?: number
    respiratoryRate?: number
    oxygenSaturation?: number
  }
  status: "active" | "closed" | "followup"
  followUpDate?: Date
  // Optimistic-concurrency counter. Every independent section update bumps it.
  revision: number
  // sha256 over the canonical clinical content (see lib/case-hash.ts).
  // Used for duplicate-submission detection, not as a security seal.
  contentHash?: string
  hashVersion?: number
  createdAt: Date
  updatedAt: Date
}

const CaseFileSchema = new mongoose.Schema<ICaseFile>(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    facilityId: {
      type: String,
      required: true,
    },
    facilityName: {
      type: String,
    },
    facilityType: {
      type: String,
    },
    doctorName: {
      type: String,
      required: true,
    },
    diagnosis: {
      type: String,
      required: true,
    },
    symptoms: [String],
    notes: String,
    attachments: [
      {
        name: String,
        url: String,
        type: String,
        uploadedAt: Date,
      },
    ],
    allergies: [String],
    generalInfo: {
      age: { type: Number, min: 0, max: 150 },
      heightCm: { type: Number, min: 20, max: 300 },
      weightKg: { type: Number, min: 0.5, max: 1000 },
      bmi: { type: Number, min: 0, max: 200 },
    },
    vitals: {
      temperature: Number,
      bloodPressure: String,
      heartRate: Number,
      respiratoryRate: Number,
      oxygenSaturation: Number,
    },
    status: {
      type: String,
      enum: ["active", "closed", "followup"],
      default: "active",
    },
    followUpDate: Date,
    revision: {
      type: Number,
      default: 0,
    },
    contentHash: {
      type: String,
      index: true,
    },
    hashVersion: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
)

CaseFileSchema.index({ patientId: 1 })
CaseFileSchema.index({ facilityId: 1 })
CaseFileSchema.index({ doctorId: 1 })
CaseFileSchema.index({ status: 1 })
CaseFileSchema.index({ patientId: 1, contentHash: 1 })
// Phase C: filter/sort coverage (list GETs sort by createdAt; facility+status filters).
CaseFileSchema.index({ createdAt: -1 })
CaseFileSchema.index({ facilityId: 1, status: 1 })
CaseFileSchema.index({ facilityId: 1, createdAt: -1 })

// Derive BMI whenever height + weight are both present, so it stays
// consistent no matter which write path (create / section PATCH) set them.
CaseFileSchema.pre("save", function () {
  const doc = this as any
  const g = doc.generalInfo
  if (g && g.heightCm != null && g.weightKg != null) {
    const h = Number(g.heightCm)
    const w = Number(g.weightKg)
    if (Number.isFinite(h) && Number.isFinite(w) && h > 0 && w > 0) {
      g.bmi = Math.round((w / ((h / 100) * (h / 100))) * 10) / 10
    }
  } else if (g) {
    g.bmi = undefined
  }
})

const CaseFileModel =
  mongoose.models.CaseFile ||
  mongoose.model<ICaseFile>("CaseFile", CaseFileSchema)

export default CaseFileModel
