import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import PatientModel from "@/model/Patient"
import mongoose from "mongoose"
import { hash } from "bcryptjs"

export async function GET(req: Request) {
  await dbConnect()
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)
  const [users, total] = await Promise.all([
    UserModel.find().select("-password -__v").sort({ createdAt: -1 }).lean().limit(limit).skip(skip),
    UserModel.countDocuments(),
  ])
  return NextResponse.json({ success: true, users, total, limit, skip })
}

export async function POST(req: Request) {
  try {
    await dbConnect()
    const body = await req.json()
    const { name, email, password, role, specialization, mpin, linkedPatientId } = body

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 })
    }

    const safeEmail = String(email)
    const existing = await UserModel.findOne({ email: safeEmail })
    if (existing) {
      return NextResponse.json({ success: false, message: "User exists" }, { status: 400 })
    }

    // Optional MPIN login (used by lab technicians / patients who sign in
    // with an MPIN instead of email+password).
    let safeMpin: string | undefined
    if (mpin !== undefined && mpin !== null && String(mpin).trim() !== "") {
      safeMpin = String(mpin).trim()
      const mpinTaken = await UserModel.findOne({ mpin: safeMpin })
      if (mpinTaken) {
        return NextResponse.json({ success: false, message: "That MPIN is already in use." }, { status: 400 })
      }
    }

    // Optional patient link (required for the "patient" role to resolve
    // own-record scoping).
    let patientLink: mongoose.Types.ObjectId | undefined
    if (linkedPatientId !== undefined && linkedPatientId !== null && String(linkedPatientId).trim() !== "") {
      const rawLink = String(linkedPatientId).trim()
      if (!mongoose.Types.ObjectId.isValid(rawLink)) {
        return NextResponse.json({ success: false, message: "Invalid linked patient id." }, { status: 400 })
      }
      const linked = await PatientModel.findById(rawLink).select("_id")
      if (!linked) {
        return NextResponse.json({ success: false, message: "Linked patient not found." }, { status: 400 })
      }
      patientLink = linked._id as mongoose.Types.ObjectId
    }

    if (role === "patient" && !patientLink) {
      return NextResponse.json({ success: false, message: "Patient accounts require a linked patient record." }, { status: 400 })
    }

    const hashedPassword = await hash(password, 12)
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      specialization,
      ...(safeMpin ? { mpin: safeMpin } : {}),
      ...(patientLink ? { linkedPatientId: patientLink } : {}),
    })

    return NextResponse.json({ success: true, user: { ...user.toObject(), password: undefined } })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 })
  }
}
