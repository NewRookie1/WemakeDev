"use server"

import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { revalidatePath } from "next/cache"

type FacilityType = "hospital" | "clinic" | "lab"

async function requireSuperAdmin() {
  const session = await auth()
  if (!session?.user || session.user.role !== "superadmin") {
    throw new Error("Only a superadmin can manage facilities.")
  }
}

function generateMpin(length: number) {
  return Math.floor(Math.random() * Math.pow(10, length)).toString().padStart(length, "0")
}

async function freshMpin(length: number) {
  let mpin = generateMpin(length)
  while (mpin === "2580" || (await UserModel.findOne({ mpin }))) {
    mpin = generateMpin(length)
  }
  return mpin
}

export async function superAddFacility(name: string, type: FacilityType) {
  await requireSuperAdmin()
  await dbConnect()
  const clean = name.trim()
  if (!clean) throw new Error("Facility name is required.")
  const mpin = await freshMpin(type === "hospital" ? 6 : 4)
  const created = await UserModel.create({
    name: clean,
    role: "receptionist",
    facilityType: type,
    mpin,
    active: true,
  })
  revalidatePath("/super-admin/facilities")
  return { id: created._id.toString(), mpin }
}

export async function superUpdateFacility(
  id: string,
  updates: { name?: string; type?: FacilityType; active?: boolean; regenerateMpin?: boolean }
) {
  await requireSuperAdmin()
  await dbConnect()
  const fac = await UserModel.findById(id)
  if (!fac) throw new Error("Facility not found.")

  let mpin: string | null = null
  if (updates.name?.trim()) fac.name = updates.name.trim()
  if (updates.type && updates.type !== fac.facilityType) {
    // MPIN length depends on type, so a type change needs a fresh MPIN.
    fac.facilityType = updates.type
    mpin = await freshMpin(updates.type === "hospital" ? 6 : 4)
    fac.mpin = mpin
  } else if (updates.regenerateMpin) {
    mpin = await freshMpin(fac.facilityType === "hospital" ? 6 : 4)
    fac.mpin = mpin
  }
  if (typeof updates.active === "boolean") fac.active = updates.active

  await fac.save()
  revalidatePath("/super-admin/facilities")
  return { mpin }
}

export async function superRemoveFacility(id: string) {
  await requireSuperAdmin()
  await dbConnect()
  await UserModel.findByIdAndDelete(id)
  revalidatePath("/super-admin/facilities")
}
