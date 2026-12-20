import mongoose from "mongoose"
import PatientModel from "@/model/Patient"

/**
 * Resolve any client-supplied patient identifier to the Patient document's
 * ObjectId. Callers send different shapes: Mongo _id strings, human-readable
 * "P-XXXX" codes, or (from some integrations) raw numbers. Passing those
 * straight into an ObjectId-typed field throws
 * "Cast to ObjectId failed" → 500. This resolves them, or throws an Error
 * with a 400-friendly message when the patient cannot be found.
 */
export async function resolvePatient(input: unknown): Promise<{ _id: mongoose.Types.ObjectId; name: string }> {
  if (input === undefined || input === null || input === "") {
    throw new Error("patientId is required.")
  }

  const raw = String(input).trim()

  if (mongoose.Types.ObjectId.isValid(raw)) {
    const byId = await PatientModel.findById(raw)
    if (byId) {
      return { _id: byId._id as mongoose.Types.ObjectId, name: byId.name }
    }
  }

  const byCode = await PatientModel.findOne({ patientId: raw })
  if (byCode) {
    return { _id: byCode._id as mongoose.Types.ObjectId, name: byCode.name }
  }

  throw new Error(`No patient found for identifier "${raw}".`)
}
