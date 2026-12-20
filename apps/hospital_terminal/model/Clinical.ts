import mongoose from "mongoose"

// Lean read mirrors of the hospital terminal's clinical collections.
// Same shared MongoDB — only the fields the analytics API aggregates on.
// Collection names are pinned explicitly so pluralization can never drift.
function leanModel(name: string, collection: string, def: Record<string, any>) {
  const schema = new mongoose.Schema(def, { timestamps: true, strict: false, collection })
  return mongoose.models[name] || mongoose.model(name, schema)
}

export const PatientMirror = () =>
  leanModel("AnalyticsPatient", "patients", {
    patientId: String,
    name: String,
    facilityId: String,
    age: Number,
    gender: String,
    priority: Number,
    condition: String,
    assigned: Boolean,
  })

export const AppointmentMirror = () =>
  leanModel("AnalyticsAppointment", "appointments", {
    patientId: mongoose.Schema.Types.ObjectId,
    facilityId: String,
    doctorId: mongoose.Schema.Types.ObjectId,
    dateTime: Date,
    status: String,
    priority: Number,
    type: String,
  })

export const BedMirror = () =>
  leanModel("AnalyticsBed", "beds", {
    facilityId: String,
    ward: String,
    status: String,
  })

export const CaseFileMirror = () =>
  leanModel("AnalyticsCaseFile", "casefiles", {
    patientId: mongoose.Schema.Types.ObjectId,
    facilityId: String,
    doctorId: mongoose.Schema.Types.ObjectId,
    status: String,
  })

export const PrescriptionMirror = () =>
  leanModel("AnalyticsPrescription", "prescriptions", {
    patientId: mongoose.Schema.Types.ObjectId,
    facilityId: String,
    status: String,
  })

export const TestReportMirror = () =>
  leanModel("AnalyticsTestReport", "testreports", {
    patientId: mongoose.Schema.Types.ObjectId,
    facilityId: String,
    status: String,
    priority: String,
    testName: String,
  })
