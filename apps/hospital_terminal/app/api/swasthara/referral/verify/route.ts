import { NextResponse } from "next/server"
import { verifyReferralToken } from "@/lib/referral-token"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const token = url.searchParams.get("token")
  const secret = process.env.SWASTHARA_API_SECRET

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Missing referral token" },
      { status: 400 }
    )
  }

  if (!secret) {
    return NextResponse.json(
      { success: false, message: "Server misconfiguration: missing SWASTHARA_API_SECRET" },
      { status: 500 }
    )
  }

  const result = verifyReferralToken(token, secret)
  if (!result.valid || !result.claims) {
    return NextResponse.json(
      { success: false, message: result.error || "Invalid referral token" },
      { status: 401 }
    )
  }

  return NextResponse.json({ success: true, referral: result.claims })
}
