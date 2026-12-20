import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { dbConnect } from "@/lib/dbConnect"
import WardModel from "@/model/Ward"
import BedModel from "@/model/Bed"

function isAdmin(role: unknown) {
  return role === "admin"
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()

  // Admins managing wards need inactive ones too (?all=true).
  const { searchParams } = new URL(request.url)
  const showAll = searchParams.get("all") === "true" && isAdmin(session.user.role)
  // Phase C: pagination (default 25, max 200 to honor full-list UIs requesting limit=200).
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 200)
  const skip = Math.max(parseInt(searchParams.get("skip") || "0", 10) || 0, 0)
  const wardsQuery = showAll ? {} : { active: true }
  const [wards, total] = await Promise.all([
    WardModel.find(wardsQuery).sort({ floor: 1, name: 1 }).select("-__v").lean().limit(limit).skip(skip),
    WardModel.countDocuments(wardsQuery),
  ])

  return NextResponse.json({
    success: true,
    wards,
    total,
    limit,
    skip,
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, message: "Only admins can add wards." }, { status: 403 })
  }

  try {
    await dbConnect()

    const body = await request.json()

    if (!body.name) {
      return NextResponse.json({ success: false, message: "Ward name is required." }, { status: 400 })
    }

    const ward = await WardModel.create(body)

    return NextResponse.json({
      success: true,
      ward,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("Ward creation error:", error)
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session?.user || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, message: "Only admins can edit wards." }, { status: 403 })
  }

  try {
    await dbConnect()

    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ success: false, message: "Ward id is required." }, { status: 400 })
    }

    const ward = await WardModel.findById(id)
    if (!ward) {
      return NextResponse.json({ success: false, message: "Ward not found." }, { status: 404 })
    }

    // Renaming a ward must follow its beds, which store the ward name.
    if (updates.name && updates.name !== ward.name) {
      await BedModel.updateMany({ ward: ward.name }, { ward: updates.name })
    }

    Object.assign(ward, updates)
    await ward.save()

    return NextResponse.json({ success: true, ward })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("Ward update error:", error)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, message: "Only admins can remove wards." }, { status: 403 })
  }

  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ success: false, message: "Ward id is required." }, { status: 400 })
    }

    const ward = await WardModel.findById(id)
    if (!ward) {
      return NextResponse.json({ success: false, message: "Ward not found." }, { status: 404 })
    }

    const bedsInWard = await BedModel.countDocuments({ ward: ward.name })
    if (bedsInWard > 0) {
      return NextResponse.json(
        { success: false, message: `Cannot remove "${ward.name}" — ${bedsInWard} bed(s) still belong to it. Move or delete those beds first.` },
        { status: 400 }
      )
    }

    await WardModel.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("Ward delete error:", error)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
