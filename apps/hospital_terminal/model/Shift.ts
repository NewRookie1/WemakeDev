import mongoose from "mongoose"

export type ShiftStatus = "scheduled" | "in_progress" | "completed" | "cancelled"

export interface IShift extends mongoose.Document {
  doctorId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
  }
  doctorName: string
  wardId?: {
    type: mongoose.Schema.Types.ObjectId
    ref: "Ward"
  }
  ward?: string
  date: Date
  startTime: string
  endTime: string
  breakStart?: string
  breakEnd?: string
  status: ShiftStatus
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const ShiftSchema = new mongoose.Schema<IShift>(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctorName: {
      type: String,
      required: true,
    },
    wardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ward",
    },
    ward: String,
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    breakStart: String,
    breakEnd: String,
    status: {
      type: String,
      enum: ["scheduled", "in_progress", "completed", "cancelled"],
      default: "scheduled",
    },
    notes: String,
  },
  {
    timestamps: true,
  }
)

ShiftSchema.index({ doctorId: 1, date: 1 })
ShiftSchema.index({ ward: 1, date: 1 })
ShiftSchema.index({ date: 1, status: 1 })
// Phase C: filter/sort coverage (status-only + recency).
ShiftSchema.index({ status: 1 })
ShiftSchema.index({ createdAt: -1 })

const ShiftModel =
  mongoose.models.Shift || mongoose.model<IShift>("Shift", ShiftSchema)

export default ShiftModel
