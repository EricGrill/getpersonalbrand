import { Suspense } from "react"
import type { Metadata } from "next"
import { AuthCard } from "../_components/AuthCard"
import { VerifyEmailForm } from "./VerifyEmailForm"

export const metadata: Metadata = { referrer: "no-referrer" }

export default function VerifyEmailPage() {
  return (
    <AuthCard title="Verify your email">
      <Suspense fallback={<p>Loading verification...</p>}><VerifyEmailForm /></Suspense>
    </AuthCard>
  )
}
