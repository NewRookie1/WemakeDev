import mongoose from "mongoose"

// Detailed doctor record captured at registration (6 sections).
// Lives in the Register app's own model files — shared MongoDB, no changes
// to the terminal. userId links to the login User (role doctor, MPIN).
const DoctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    facilityId: { type: String, index: true },

    // Basic
    basic: {
      fullName: { type: String, required: true },
      photoUrl: String,
      gender: String,
      qualification: String, // MBBS, MD, MS, etc.
      regNumber: String, // medical registration number
      experience: String,
      languages: [String],
    },

    // Specialization
    specialization: {
      department: String,
      primary: String,
      sub: String,
      conditionsTreated: String,
      procedures: String,
    },

    // Hospital association
    association: {
      hospitalName: String,
      department: String,
      designation: String,
      opdRoom: String,
      associated: [String], // other hospitals/clinics
    },

    // Availability
    availability: {
      available: { type: Boolean, default: true },
      opdDays: [String],
      opdTimings: String,
      emergencyDuty: { type: Boolean, default: false },
      onCall: { type: Boolean, default: false },
      nextAvailable: String,
      consultStatus: String, // Available / Busy / On leave
    },

    // Contact
    contact: {
      hospitalContact: String,
      email: String,
      phone: String,
      appointmentLink: String,
    },

    // Professional information
    professional: {
      qualifications: String,
      university: String,
      certifications: [String],
      fellowships: [String],
      memberships: [String],
      publications: String,
    },
  },
  { timestamps: true }
)

// Phase C: filter/sort coverage (facility scoping; recency). Field-level
// indexes for userId/facilityId already declared inline above.
DoctorSchema.index({ createdAt: -1 })
DoctorSchema.index({ facilityId: 1, createdAt: -1 })

const DoctorModel =
  mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema)

export default DoctorModel
