import mongoose from "mongoose"

export type WardType = "emergency" | "icu" | "normal" | "consultation"

export interface IWard extends mongoose.Document {
  name: string
  type: WardType
  floor: number
  capacity: number
  facilityId: string
  occupied: number
  description?: string
  features?: string[]
  active: boolean
  createdAt: Date
  updatedAt: Date
}

const WardSchema = new mongoose.Schema<IWard>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["emergency", "icu", "normal", "consultation"],
      required: true,
    },
    floor: {
      type: Number,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      default: 10,
    },
    facilityId: {
      type: String,
      required: true,
    },
    occupied: {
      type: Number,
      default: 0,
    },
    description: String,
    features: [String],
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

WardSchema.index({ type: 1, floor: 1 })
WardSchema.index({ facilityId: 1 })
// Phase C: filter coverage (active-only list GET).
WardSchema.index({ active: 1 })

const WardModel =
  mongoose.models.Ward || mongoose.model<IWard>("Ward", WardSchema)

export default WardModel
