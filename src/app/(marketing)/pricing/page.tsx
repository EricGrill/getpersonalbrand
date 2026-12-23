import type { Metadata } from "next"
import Link from "next/link"
import { Check } from "lucide-react"

export const metadata: Metadata = {
  title: "Pricing | Free personal website builder",
  description: "Build and publish a personal website for free. Hosting, a GetPersonalBrand address, contact forms and analytics are included.",
}

const included = [
  "Hosting and a free GetPersonalBrand address",
  "Templates and a drag-and-drop editor for your bio, links and portfolio",
  "A contact form and an inbox for messages",
  "Analytics for page views and link clicks",
]

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 text-[#173f35] sm:px-8 sm:py-20">
      <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl">
        It’s free to build and publish.
      </h1>
      <h2 className="mt-10 text-xl font-bold">What’s included</h2>
      <ul className="mt-4 space-y-3">
        {included.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Check className="mt-0.5 size-5 shrink-0 rounded-full bg-[#d8ff8d] p-0.5" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-xl leading-7 text-[#425e54]">
        You can also connect your own domain for free. If you buy one, you pay your registrar
        for registration and renewals.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <Link href="/register" className="rounded-full bg-[#173f35] px-6 py-3 font-bold text-white hover:bg-[#24594b]">
          Build your free site
        </Link>
        <Link href="/faq#free" className="font-semibold underline underline-offset-4">
          Read the FAQ
        </Link>
      </div>
    </main>
  )
}
