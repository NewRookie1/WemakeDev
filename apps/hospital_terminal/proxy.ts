import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

// "/api/payments" is exempt ONLY because the Razorpay webhook lives there;
// it authenticates via HMAC signature, not a session (see payments/webhook).
const publicPaths = ["/", "/home", "/hub", "/customer", "/facility", "/register", "/login", "/health", "/api/auth", "/api/swasthara", "/api/register", "/api/payments"]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (process.env.BYPASS_AUTH === "true" && process.env.NODE_ENV !== "production") {
    return NextResponse.next()
  }

  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  if (pathname.startsWith("/api/")) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

    if (!token) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    return NextResponse.next()
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

  if (!token) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  const role = token.role as string
  const facilityType = token.facilityType as string | undefined

  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  if (pathname.startsWith("/super-admin") && role !== "superadmin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Merged Hospital HR section (was :3001): hospital admins + HR only.
  if (pathname.startsWith("/hr") && role !== "admin" && role !== "hr") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Merged Pharmacy section (was :3004): pharmacists + admins only.
  if (pathname.startsWith("/pharmacy") && role !== "pharmacist" && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Merged Superadmin section (was :3005): platform owner only.
  // (The legacy /super-admin terminal path above keeps its own gate.)
  if (pathname.startsWith("/superadmin") && role !== "superadmin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Private-lab section: lab technicians (and admins) only.
  if (pathname.startsWith("/lab") && role !== "lab_technician" && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Private-clinic (OPD) section: clinic doctors (and admins) only.
  // Mirrors the sidebar Clinic group visibility.
  if (pathname.startsWith("/clinic") && !(role === "admin" || (role === "doctor" && facilityType === "clinic"))) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Bed allotment + auto bed assignment stay hospital-only: clinic
  // facilities and lab technicians never enter the allocator.
  if (pathname.startsWith("/allocator") && (role === "lab_technician" || facilityType === "clinic" || facilityType === "lab")) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  if (pathname.startsWith("/doctor") && role !== "doctor" && role !== "admin" && role !== "lab_technician" && role !== "receptionist" && role !== "patient") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
