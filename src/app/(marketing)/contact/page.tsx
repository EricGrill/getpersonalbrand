import type { Metadata } from "next"
import { Mail } from "lucide-react"
import { SupportEmail } from "@/components/marketing/support-email"
import { appUrl } from "@/lib/site-url"

export const metadata: Metadata = {
  title: "Contact",
  description: "Email GetPersonalBrand for help with your account, website, or a privacy request.",
  alternates: { canonical: appUrl("/contact") },
}

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 text-[#173f35] sm:px-8 sm:py-24">
      <h1 className="text-4xl font-extrabold tracking-[-0.045em] sm:text-6xl">Contact us</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-[#435d53]">
        Need help with your account or website? Have a question about your data? Email GetPersonalBrand support.
      </p>
      <div className="mt-8 rounded-3xl border border-[#173f35]/10 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-3 text-sm font-bold min-[400px]:text-base sm:text-xl">
          <Mail className="hidden size-5 min-[360px]:block" aria-hidden="true" />
          <SupportEmail />
        </div>
        <p className="mt-4 text-sm leading-6 text-[#435d53]">
          If you’re writing about a site, include its web address and a short description of
          what happened. Keep passwords and sign-in codes out of your email.
        </p>
      </div>
    </main>
  )
}
