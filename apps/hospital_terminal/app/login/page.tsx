import { Suspense } from "react"
import { LoginForm } from "./login-form"

// Server shell for /login. LoginForm calls useSearchParams(), which during
// static prerendering requires a Suspense boundary above it (otherwise
// `next build` fails with missing-suspense-with-csr-bailout). The fallback
// mirrors the login gradient so the swap is seamless; the real form (with
// ?type= hints, referral tokens, callbackUrl) hydrates immediately after.
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(145deg, #161054 0%, #0B3C49 36%, #3A1563 70%, #142850 100%)",
            color: "#E2E8F0",
          }}
        >
          <p className="mc-sub">Loading…</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
