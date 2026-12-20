import crypto from "crypto"

export function hasValidServiceBearerToken(
  authorizationHeader: string | null,
  secret: string | undefined
): boolean {
  if (!secret || !authorizationHeader) {
    return false
  }

  if (!authorizationHeader.startsWith("Bearer ")) {
    return false
  }

  const token = authorizationHeader.slice("Bearer ".length).trim()
  if (!token) {
    return false
  }

  const tokenBuffer = Buffer.from(token)
  const secretBuffer = Buffer.from(secret)

  if (tokenBuffer.length !== secretBuffer.length) {
    return false
  }

  return crypto.timingSafeEqual(tokenBuffer, secretBuffer)
}
