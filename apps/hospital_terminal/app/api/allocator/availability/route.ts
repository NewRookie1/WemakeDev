import { dbConnect } from "@/lib/dbConnect"
import Bed from "@/model/Bed" 
import { NextResponse } from "next/server"

export async function GET() {
  await dbConnect()

  const beds = await Bed.find({ status: "available" })

  return NextResponse.json({
    success: true,
    availableBeds: beds
  })
}