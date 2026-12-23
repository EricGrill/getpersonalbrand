import type { Metadata } from "next"
import { SupportForm } from "./support-form"

export const metadata: Metadata = {
  title: "Support",
  description: "Contact GetPersonalBrand for account, export, deletion, or privacy requests.",
}

export default function SupportPage() {
  return (
    <main className="bg-[#f7f8f2]">
      <div className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
        <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-[#173f35]">Support</h1>
        <p className="mt-4 text-base leading-7 text-[#527263]">
          Use this form for account access, data export, deletion, correction, or other questions about GetPersonalBrand.
          Signed-in users can also download or delete their account from Settings.
        </p>
        <div className="mt-8 rounded-2xl border border-[#173f35]/10 bg-white p-6">
          <SupportForm />
        </div>
      </div>
    </main>
  )
}
