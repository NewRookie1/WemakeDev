"use client"

import { useState } from "react"
import { notifySuccess, notifyError } from "@/lib/alert"

/**
 * Collect a booking fee with Razorpay Checkout (UPI/cards).
 * Flow: POST /api/appointments/:id/payment/order → open checkout.js with
 * the returned keyId/order → handler POSTs .../payment/verify (signature
 * checked server-side). The webhook also confirms, so closing the modal
 * mid-payment is safe — the booking confirms when Razorpay reports it.
 */
export function RazorpayPayButton({
  appointmentId,
  amountPaise,
  label,
  onPaid,
}: {
  appointmentId: string
  amountPaise: number
  label?: string
  onPaid?: () => void
}) {
  const [busy, setBusy] = useState(false)

  async function collect() {
    setBusy(true)
    try {
      const res = await fetch(`/api/appointments/${appointmentId}/payment/order`, { method: "POST" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        notifyError(data.message || "Could not start payment.")
        return
      }
      if (data.alreadyPaid) {
        notifySuccess("Already paid.")
        onPaid?.()
        return
      }

      const win = window as any
      if (!win.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script")
          s.src = "https://checkout.razorpay.com/v1/checkout.js"
          s.onload = () => resolve()
          s.onerror = () => reject(new Error("Could not load Razorpay checkout."))
          document.body.appendChild(s)
        })
      }

      const rzp = new win.Razorpay({
        key: data.keyId,
        order_id: data.order.id,
        amount: data.order.amount,
        currency: data.order.currency || "INR",
        name: "Swasthara",
        description: "Appointment booking fee",
        handler: async (response: any) => {
          const vRes = await fetch(`/api/appointments/${appointmentId}/payment/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          })
          const vData = await vRes.json().catch(() => ({}))
          if (vRes.ok && vData.success) {
            notifySuccess("Payment received — booking confirmed.")
            onPaid?.()
          } else {
            notifyError(vData.message || "Payment received but verification failed — the webhook will confirm it.")
          }
          setBusy(false)
        },
        modal: { ondismiss: () => setBusy(false) },
      })
      rzp.on("payment.failed", () => {
        notifyError("Payment failed. Please retry.")
        setBusy(false)
      })
      rzp.open()
    } catch (err) {
      notifyError(err instanceof Error ? err.message : "Payment failed to start.")
      setBusy(false)
    }
  }

  return (
    <button type="button" className="mc-btn mc-btn-cyan" disabled={busy} onClick={collect}>
      {busy ? "Processing…" : label || `Collect ₹${(amountPaise / 100).toFixed(2)}`}
    </button>
  )
}
