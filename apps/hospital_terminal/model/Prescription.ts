import mongoose from "mongoose"

export interface IPrescription extends mongoose.Document {
  caseFileId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "CaseFile"
  }
  patientId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "Patient"
  }
  patientName: string
  doctorId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
  }
  doctorName: string
  facilityId?: string
  facilityName?: string
  facilityType?: string
  medications: {
    name: string
    dosage: string
    frequency: string
    duration: string
    instructions?: string
  }[]
  notes?: string
  status: "active" | "completed" | "cancelled"
  startDate: Date
  endDate?: Date
  createdAt: Date
  updatedAt: Date
}

const PrescriptionSchema = new mongoose.Schema<IPrescription>(
  {
    caseFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CaseFile",
    },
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
    doctorName: {
      type: String,
      required: true,
    },
    facilityId: {
      type: String,
      index: true,
    },
    facilityName: {
      type: String,
    },
    facilityType: {
      type: String,
    },
    medications: [
      {
        name: { type: String, required: true },
        dosage: { type: String, required: true },
        frequency: { type: String, required: true },
        duration: { type: String, required: true },
        instructions: String,
      },
    ],
    notes: String,
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: Date,
  },
  {
    timestamps: true,
  }
)

PrescriptionSchema.index({ caseFileId: 1 })
PrescriptionSchema.index({ patientId: 1 })
PrescriptionSchema.index({ doctorId: 1 })
// Phase C: filter/sort coverage (status filter; recency sort; facility scoping).
PrescriptionSchema.index({ status: 1 })
PrescriptionSchema.index({ createdAt: -1 })
PrescriptionSchema.index({ facilityId: 1, status: 1 })

const PrescriptionModel =
  mongoose.models.Prescription ||
  mongoose.model<IPrescription>("Prescription", PrescriptionSchema)

export default PrescriptionModel
