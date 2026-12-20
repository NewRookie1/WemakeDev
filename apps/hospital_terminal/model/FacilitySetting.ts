import mongoose from "mongoose"

// Per-facility operational toggles. One document per facilityId — labs and
// clinics use autoAssignAppointments to let bookings without an explicit
// assignee fall through to automatic staff assignment instead of failing.
export interface IFacilitySetting extends mongoose.Document {
  facilityId: string
  facilityName?: string
  autoAssignAppointments: boolean
  updatedBy?: string
  updatedByName?: string
  createdAt: Date
  updatedAt: Date
}

const FacilitySettingSchema = new mongoose.Schema<IFacilitySetting>(
  {
    facilityId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    facilityName: {
      type: String,
    },
    autoAssignAppointments: {
      type: Boolean,
      default: false,
    },
    updatedBy: String,
    updatedByName: String,
  },
  {
    timestamps: true,
  }
)

const FacilitySettingModel =
  mongoose.models.FacilitySetting ||
  mongoose.model<IFacilitySetting>("FacilitySetting", FacilitySettingSchema)

export default FacilitySettingModel
