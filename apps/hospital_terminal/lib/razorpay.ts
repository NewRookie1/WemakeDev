import crypto from "crypto"

/**
 * Razorpay (India: UPI/cards/netbanking) — minimal REST client, no SDK.
 *
 * Server-side only: uses RAZORPAY_KEY_SECRET to create orders and verify
 * signatures. The browser checkout needs only RAZORPAY_KEY_ID
 * (NEXT_PUBLIC_RAZORPAY_KEY_ID in a real checkout UI; the order response
 * also carries keyId so no rebuild is needed when keys rotate... keys are
 * runtime env on the server — only the public key id is returned).
 *
 * If keys are absent, callers get { configured: false } and must respond
 * 503 instead of pretending a payment happened.
 */

const KEY_ID = process.env.RAZORPAY_KEY_ID
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET

export const razorpayConfigured = Boolean(KEY_ID && KEY_SECRET)

export interface RazorpayOrder {
  id: string
  entity: string
  amount: number
  currency: string
  status: string
}

export async function createRazorpayOrder(opts: {
  amountPaise: number
  receipt: string
  notes?: Record<string, string>
}): Promise<RazorpayOrder> {
  if (!razorpayConfigured) throw new Error("Razorpay is not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing).")
  const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64")
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
    body: JSON.stringify({
      amount: opts.amountPaise,
      currency: "INR",
      receipt: opts.receipt.slice(0, 40),
      notes: opts.notes || {},
    }),
  })
  const data: any = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(`Razorpay order creation failed: ${data?.error?.description || res.status}`)
  }
  return data as RazorpayOrder
}

/** Checkout callback signature: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string): boolean {
  if (!KEY_SECRET || !signature) return false
  const expected = crypto.createHmac("sha256", KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex")
  return timingSafeEqualHex(expected, signature)
}

/** Webhook signature: HMAC_SHA256(raw_body, webhook_secret) in x-razorpay-signature. */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!WEBHOOK_SECRET || !signature) return false
  const expected = crypto.createHmac("sha256", WEBHOOK_SECRET).update(rawBody).digest("hex")
  return timingSafeEqualHex(expected, signature)
}

function timingSafeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb)
}

export const razorpayKeyId = KEY_ID || null
