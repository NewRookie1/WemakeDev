import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import PatientModel from "@/model/Patient"
import BedModel from "@/model/Bed"
import WardModel from "@/model/Ward"
import AppointmentModel from "@/model/Appointment"
import CaseFileModel from "@/model/CaseFile"
import TestReportModel from "@/model/TestReport"
import PrescriptionModel from "@/model/Prescription"
import NotificationModel from "@/model/Notification"

// Production mode: NO sample data is seeded. All sample staff, patients, wards,
// beds, cases, prescriptions, appointments and notifications were removed for
// deployment. Real records are created through:
//   - Registration app (:3002) — new hospitals/doctors
//   - Superadmin console (:3005) — any staff, MPIN resets
//   - Hospital HR (:3001/hr) — staff management
// seedDatabase is kept as a no-op so /api/seed and boot auto-seed stay safe.
export async function seedDatabase() {
  await dbConnect()

  console.log("Seed skipped: production build ships with no sample data.")

  return {
    success: true,
    message: "No sample data in production",
    stats: {
      users: 0,
      wards: 0,
      beds: 0,
      patients: 0,
      cases: 0,
    },
  }
}

export async function resetDatabase() {
  await dbConnect()

  console.log("Resetting database...")

  await Promise.all([
    UserModel.deleteMany({}),
    PatientModel.deleteMany({}),
    BedModel.deleteMany({}),
    WardModel.deleteMany({}),
    AppointmentModel.deleteMany({}),
    CaseFileModel.deleteMany({}),
    TestReportModel.deleteMany({}),
    PrescriptionModel.deleteMany({}),
    NotificationModel.deleteMany({}),
  ])

  console.log("All collections cleared")

  return seedDatabase()
}
