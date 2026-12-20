import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth-options"
import { seedDatabase } from "@/lib/seed"

// Seeding endpoint. Previously listed in middleware.ts `publicPaths`, meaning
// ANY unauthenticated request could reseed (and effectively pollute/reset)
// the live database. Now requires an authenticated admin session and is
// disabled in production unless explicitly allowed.
export async function POST() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DB_SEED !== "true") {
    return NextResponse.json(
      { success: false, message: "Database seeding is disabled in production." },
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
    const result = await seedDatabase()
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
