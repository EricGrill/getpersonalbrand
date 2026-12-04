import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { MarketingFooter } from "@/components/marketing/marketing-footer"
import { MarketingHeader } from "@/components/marketing/marketing-header"

export const metadata: Metadata = {
  title: "Blog",
  description: "Practical guides for building a personal website, showing your work, and making it easier for clients to contact you.",
  alternates: { canonical: "/blog" },
}

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[#f7f8f2] text-[#173f35]">
      <MarketingHeader />
      <main>
        <section className="border-b border-[#173f35]/10 bg-[#eef2e7]">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#6b8f3d]">The GetPersonalBrand blog</p>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-6xl">
              Useful advice for your corner of the internet.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#527263]">
              Clear, practical guides for presenting your work and giving people an easy way to reach you.
            </p>
          </div>
        </section>
        <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <article className="rounded-[28px] border border-[#173f35]/10 bg-white p-7 shadow-[0_16px_50px_rgba(23,63,53,0.06)] sm:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-[#6b8f3d]">
              <span>Freelancing</span>
              <span className="text-[#173f35]/25" aria-hidden="true">/</span>
              <time dateTime="2026-12-04" className="text-[#62766d]">December 4, 2026</time>
              <span className="text-[#173f35]/25" aria-hidden="true">/</span>
              <span className="text-[#62766d]">8 min read</span>
            </div>
            <h2 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-[-0.04em] sm:text-4xl">
              <Link href="/blog/freelancer-personal-website" className="transition hover:text-[#527263]">
                The one-page freelancer website that gets you hired
              </Link>
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[#527263]">
              You do not need a huge portfolio. Start with one page that explains your services, shows three pieces of proof, and gives a potential client a simple way to get in touch.
            </p>
            <Link
              href="/blog/freelancer-personal-website"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-[#365f50]"
            >
              Read the guide
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </article>
        </section>
      </main>
      <MarketingFooter />
    </div>
  )
}
