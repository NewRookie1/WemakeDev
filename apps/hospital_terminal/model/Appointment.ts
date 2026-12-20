import mongoose from "mongoose"

export type AppointmentStatus = "scheduled" | "completed" | "missed" | "cancelled" | "rescheduled" | "pending_payment"
export type PaymentStatus = "not_required" | "pending" | "paid" | "failed" | "refunded"
export type QueueStatus = "waiting" | "in-consultation" | "completed" | "skipped" | "cancelled"

export interface IAppointment extends mongoose.Document {
  patientId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "Patient"
  }
  patientName: string
  patientPhone: string
  facilityId: string
  doctorId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
  }
  doctorName: string
  dateTime: Date
  duration: number
  status: AppointmentStatus
  priority: 1 | 2 | 3 | 4
  type: "consultation" | "followup" | "emergency" | "lab-test"
  reason?: string
  notes?: string
  rescheduledFrom?: Date
  rescheduledTo?: Date
  missedAt?: Date
  // ── Booking payment (Razorpay) ── feeAmountPaise is set at creation;
  // 0/absent = free visit (paymentStatus stays "not_required", status flows
  // as before). fee > 0 → status "pending_payment" until paid (see
  // app/api/appointments/[id]/payment/* and app/api/payments/webhook).
  feeAmountPaise?: number
  paymentStatus?: PaymentStatus
  paymentOrderId?: string
  paymentId?: string
  paymentMethod?: string
  paidAt?: Date
  // ── Patient token queue (OPD) ── tokenNumber is a per-facility, per-day
  // sequence (see app/api/queue). queueStatus drives the token board.
  tokenNumber?: number
  tokenDate?: string // YYYY-MM-DD of dateTime (UTC) — token sequence scope
  queueStatus?: QueueStatus
  createdAt: Date
  updatedAt: Date
}

const AppointmentSchema = new mongoose.Schema<IAppointment>(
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
    patientPhone: {
      type: String,
      required: true,
    },
    facilityId: {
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
    dateTime: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 30,
    },
    status: {
      type: String,
      enum: ["scheduled", "completed", "missed", "cancelled", "rescheduled", "pending_payment"],
      default: "scheduled",
    },
    feeAmountPaise: { type: Number, default: 0, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["not_required", "pending", "paid", "failed", "refunded"],
      default: "not_required",
    },
    paymentOrderId: String,
    paymentId: String,
    paymentMethod: String,
    paidAt: Date,
    tokenNumber: Number,
    tokenDate: String,
    queueStatus: {
      type: String,
      enum: ["waiting", "in-consultation", "completed", "skipped", "cancelled"],
      default: "waiting",
    },
    priority: {
      type: Number,
      enum: [1, 2, 3, 4],
      default: 4,
    },
    type: {
      type: String,
      enum: ["consultation", "followup", "emergency", "lab-test"],
      default: "consultation",
    },
    reason: String,
    notes: String,
    rescheduledFrom: Date,
    rescheduledTo: Date,
    missedAt: Date,
  },
  {
    timestamps: true,
  }
)

AppointmentSchema.index({ dateTime: 1, status: 1 })
AppointmentSchema.index({ patientId: 1 })
AppointmentSchema.index({ facilityId: 1, dateTime: 1 })
AppointmentSchema.index({ doctorId: 1, dateTime: 1 })
// Phase C: filter/sort coverage (?status filter; facility+status; recency sorts).
AppointmentSchema.index({ status: 1 })
AppointmentSchema.index({ facilityId: 1, status: 1 })
AppointmentSchema.index({ createdAt: -1 })
// Token-queue board: today's tokens for a facility in token order, and
// Razorpay order lookups from the payment webhook.
AppointmentSchema.index({ facilityId: 1, tokenDate: 1, tokenNumber: 1 })
AppointmentSchema.index({ paymentOrderId: 1 }, { sparse: true })

const AppointmentModel =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", AppointmentSchema)

export default AppointmentModel
