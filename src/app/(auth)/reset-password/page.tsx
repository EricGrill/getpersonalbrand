import { Suspense } from "react"
import type { Metadata } from "next"
import { AuthCard } from "../_components/AuthCard"
import { ResetPasswordForm } from "./ResetPasswordForm"

export const metadata: Metadata = { referrer: "no-referrer" }

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password">
      <Suspense fallback={<p>Loading reset link...</p>}><ResetPasswordForm /></Suspense>
    </AuthCard>
  )
}
