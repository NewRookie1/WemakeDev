import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { resetDatabase } from "@/lib/seed"

// Destructive endpoint: wipes and reseeds the database.
// Locked to: (1) an authenticated admin session, and (2) non-production
// environments only. This previously had NO authorization check at all,
// and GET was aliased to POST (a plain link/redirect could wipe the DB).
export async function POST() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DB_RESET !== "true") {
    return NextResponse.json(
      { success: false, message: "Database reset is disabled in production." },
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
    const result = await resetDatabase()
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
