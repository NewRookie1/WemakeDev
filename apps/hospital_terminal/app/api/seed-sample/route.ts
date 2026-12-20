import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { seedSampleDatabase } from "@/lib/seed-sample"

// Sample seed for TESTING only. Refuses to run in production — sample data must
// never reach a live database. Requires an admin session (or dev bypass).
export async function POST() {
  if ((process.env.NODE_ENV as string) === "production") {
    return NextResponse.json(
      { success: false, message: "Sample seeding is disabled in production." },
      { status: 403 }
    )
  }

  const bypass = process.env.BYPASS_AUTH === "true" && process.env.NODE_ENV !== "production"

  if (!bypass) {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }
  }

  try {
    const result = await seedSampleDatabase()
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
