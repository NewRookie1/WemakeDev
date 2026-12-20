import mongoose from "mongoose"
import UserModel from "@/model/User"

// Own-record scoping for the "patient" role: a patient login only ever sees
// its own case files / prescriptions / test reports. The link is the
// optional linkedPatientId on the User record (set by an admin when the
// patient account is created). Every other role is unrestricted here —
// their access is governed by the permission matrix instead.
export interface PatientScope {
  restricted: boolean
  patientId?: mongoose.Types.ObjectId
}

export async function resolvePatientScope(userId: unknown, role: unknown): Promise<PatientScope> {
  if (role !== "patient") return { restricted: false }
  if (!userId || !mongoose.Types.ObjectId.isValid(String(userId))) {
    const err: any = new Error("Patient session is invalid.")
    err.status = 401
    throw err
  }
  const user = await UserModel.findById(String(userId)).select("linkedPatientId").lean() as any
  if (!user?.linkedPatientId) {
    const err: any = new Error("This patient account is not linked to a patient record yet. Please contact the hospital desk.")
    err.status = 403
    throw err
  }
  return { restricted: true, patientId: user.linkedPatientId as mongoose.Types.ObjectId }
}

// A case-like doc belongs to the scoped patient when its patientId matches
// (populated docs carry {_id}, plain refs carry the id string).
export function isOwnRecord(doc: any, scope: PatientScope): boolean {
  if (!scope.restricted) return true
  const ref = doc?.patientId
  const id = ref && typeof ref === "object" ? String(ref._id || ref) : String(ref || "")
  return id === String(scope.patientId)
}
