import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { hasValidServiceBearerToken } from "@/lib/service-auth";

const API_SECRET = process.env.SWASTHARA_API_SECRET;

// POST /api/swasthara/sync-facility
// Creates an admin user for the newly registered facility
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!API_SECRET) {
      return NextResponse.json({ success: false, message: "Server misconfiguration: missing SWASTHARA_API_SECRET" }, { status: 500 });
    }

    if (!hasValidServiceBearerToken(authHeader, API_SECRET)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { facilityId, facilityName, adminEmail, adminPassword } = body;

    if (!facilityId || !adminEmail || !adminPassword) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    // Checking if user already exists
    const existing = await UserModel.findOne({ email: adminEmail.toLowerCase() });
    if (existing) {
      return NextResponse.json({ success: false, message: "Admin email already registered" }, { status: 400 });
    }

    const newUser = await UserModel.create({
      email: adminEmail,
      password: adminPassword, // will be hashed by pre-save hook in User.ts
      name: `${facilityName} Admin`,
      role: "admin",
      facilityId: facilityId,
      active: true,
    });

    return NextResponse.json({ success: true, user: newUser.email, facilityId });
  } catch (error: any) {
    console.error("Sync Facility Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
