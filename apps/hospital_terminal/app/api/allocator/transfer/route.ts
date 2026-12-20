import { dbConnect } from "@/lib/dbConnect"
import Bed from "@/model/Bed"
import { NextResponse } from "next/server"

export async function PUT(req: Request) {
  await dbConnect()

  const { patientId, newWard } = await req.json()

  const currentBed = await Bed.findOne({ patientId })

  if (!currentBed) {
    return NextResponse.json({
      success: false,
      message: "Patient not found"
    })
  }

  const newBed = await Bed.findOne({
    ward: newWard,
    status: "available"
  })

  if (!newBed) {
    return NextResponse.json({
      success: false,
      message: "No beds available in new ward"
    })
  }

  currentBed.status = "available"
  currentBed.patientId = null

  newBed.status = "occupied"
  newBed.patientId = patientId

  await currentBed.save()
  await newBed.save()

  return NextResponse.json({
    success: true,
    message: "Ward transferred successfully"
  })
}