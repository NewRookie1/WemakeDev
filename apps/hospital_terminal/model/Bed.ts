import mongoose from "mongoose"

export type BedStatus = "available" | "occupied" | "maintenance" | "reserved"

export interface IBed extends mongoose.Document {
  bedNumber: string
  wardId: mongoose.Types.ObjectId
  ward: string
  facilityId: string
  floor: number
  status: BedStatus
  patientId?: string
  priority?: number
  features?: string[]
  updatedAt: Date
}

const BedSchema = new mongoose.Schema<IBed>(
  {
    bedNumber: {
      type: String,
      required: true,
    },
    wardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ward",
      required: true,
    },
    ward: {
      type: String,
      required: true,
    },
    facilityId: {
      type: String,
      required: true,
    },
    floor: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "occupied", "maintenance", "reserved"],
      default: "available",
    },
    patientId: {
      type: String,
    },
    priority: {
      type: Number,
    },
    features: [String],
  },
  {
    timestamps: true,
  }
)

BedSchema.index({ ward: 1, status: 1 })
BedSchema.index({ bedNumber: 1 })
BedSchema.index({ facilityId: 1, status: 1 })
// Phase C: filter/sort coverage (status-only filter; recency).
BedSchema.index({ status: 1 })
BedSchema.index({ createdAt: -1 })

const BedModel =
  mongoose.models.Bed || mongoose.model<IBed>("Bed", BedSchema)

export default BedModel
