import mongoose from "mongoose"

export type PriorityLevel = 1 | 2 | 3 | 4

export type Gender = "male" | "female" | "other"

export interface IPatient extends mongoose.Document {
  patientId: string
  name: string
  facilityId: string
  email?: string
  phone: string
  age: number
  gender: Gender
  bloodType?: string
  emergencyContact?: {
    name: string
    phone: string
    relationship?: string
  }
  address?: string
  priority: PriorityLevel
  condition: string
  assigned: boolean
  bedId?: mongoose.Types.ObjectId
  assignedAt?: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const PatientSchema = new mongoose.Schema<IPatient>(
  {
    patientId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    facilityId: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 150,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },
    bloodType: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    address: String,
    priority: {
      type: Number,
      enum: [1, 2, 3, 4],
      required: true,
      default: 4,
    },
    condition: {
      type: String,
      required: true,
    },
    assigned: {
      type: Boolean,
      default: false,
    },
    bedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bed",
    },
    assignedAt: Date,
    notes: String,
  },
  {
    timestamps: true,
  }
)

PatientSchema.index({ priority: -1, assigned: 1 })
// NOTE: no explicit index on patientId — `unique: true` in the schema
// already creates it (declaring both logs a duplicate-index warning).
PatientSchema.index({ facilityId: 1 })
// Phase C: filter/sort coverage (list GETs sort by createdAt; allocator filters assigned).
PatientSchema.index({ createdAt: -1 })
PatientSchema.index({ facilityId: 1, assigned: 1 })

const PatientModel =
  mongoose.models.Patient || mongoose.model<IPatient>("Patient", PatientSchema)

export default PatientModel
