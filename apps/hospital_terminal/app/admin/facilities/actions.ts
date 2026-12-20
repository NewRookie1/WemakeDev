"use server"

import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { revalidatePath } from "next/cache"

function generateMpin(length: number) {
  return Math.floor(Math.random() * Math.pow(10, length)).toString().padStart(length, '0')
}

export async function addFacility(name: string, type: "hospital" | "clinic" | "lab") {
  await dbConnect()
  
  // Hospital gets 6-digits, clinic/lab gets 4-digits
  const mpinLength = type === "hospital" ? 6 : 4
  let mpin = generateMpin(mpinLength)
  
  // Prevent admin collision and duplicate MPins
  while (mpin === "2580" || await UserModel.findOne({ mpin })) {
    mpin = generateMpin(mpinLength)
  }

  await UserModel.create({
    name,
    role: "receptionist", // Give reception access to manage terminal
    facilityType: type,
    mpin,
    active: true,
  })

  revalidatePath("/admin/facilities")
  return mpin
}

export async function removeFacility(id: string) {
  await dbConnect()
  await UserModel.findByIdAndDelete(id)
  revalidatePath("/admin/facilities")
}

export async function resetMpin(id: string, type: "hospital" | "clinic" | "lab") {
  await dbConnect()
  const mpinLength = type === "hospital" ? 6 : 4
  let mpin = generateMpin(mpinLength)
  
  while (mpin === "2580" || await UserModel.findOne({ mpin })) {
    mpin = generateMpin(mpinLength)
  }

  await UserModel.findByIdAndUpdate(id, { mpin })
  revalidatePath("/admin/facilities")
  return mpin
}

export async function removeDoctor(id: string) {
  await dbConnect()
  await UserModel.findByIdAndDelete(id)
  revalidatePath("/admin/facilities")
}
