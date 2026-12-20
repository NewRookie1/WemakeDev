import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { dbConnect } from "@/lib/dbConnect"
import PrescriptionModel from "@/model/Prescription"
import { hasPermission } from "@/lib/permissions"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 })
  }
  // View-only roles (patient/user) cannot change prescription status.
  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  if (!hasPermission(role, "prescriptions:write")) {
    return NextResponse.json({ success: false, message: "Not authorised to update prescriptions." }, { status: 403 })
  }
  try {
    await dbConnect()
    const { id } = await params
    const body = await req.json()

    if (body.status) {
      await PrescriptionModel.findByIdAndUpdate(id, { status: body.status })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 })
  }
}
