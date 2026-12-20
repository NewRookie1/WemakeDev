import crypto from "crypto"

type ReferralClaims = {
  session_id: string
  triage_level?: number | null
  facility_name?: string | null
  facility_id?: string | null
  source?: string
  iat?: number
  exp?: number
  iss?: string
}

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/")
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4)
  return Buffer.from(normalized + padding, "base64").toString("utf8")
}

export function verifyReferralToken(
  token: string,
  secret: string
): { valid: boolean; claims?: ReferralClaims; error?: string } {
  if (!token || !secret) {
    return { valid: false, error: "Missing token or secret" }
  }

  const parts = token.split(".")
  if (parts.length !== 3) {
    return { valid: false, error: "Invalid token format" }
  }

  const [headerPart, payloadPart, signaturePart] = parts
  const signingInput = `${headerPart}.${payloadPart}`
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest("base64url")

  const sigBuffer = Buffer.from(signaturePart)
  const expectedBuffer = Buffer.from(expectedSignature)

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    return { valid: false, error: "Invalid token signature" }
  }

  try {
    const payloadJson = base64UrlDecode(payloadPart)
    const claims = JSON.parse(payloadJson) as ReferralClaims
    const now = Math.floor(Date.now() / 1000)

    if (!claims.exp || claims.exp < now) {
      return { valid: false, error: "Referral token expired" }
    }
    if (!claims.session_id) {
      return { valid: false, error: "Missing session_id in token" }
    }
    if (claims.source !== "swasthara-chatbot") {
      return { valid: false, error: "Invalid referral source" }
    }

    return { valid: true, claims }
  } catch {
    return { valid: false, error: "Unable to parse token payload" }
  }
}
