import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Blog",
  description: "Practical guides for building, sharing, and growing your personal website.",
  alternates: { canonical: "/blog" },
}

export default function BlogPage() {
  return (
    <main>
      <section className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
          <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#527263]">
            The GetPersonalBrand blog
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-6xl">
            Make your corner of the internet work harder.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[#527263] sm:text-lg">
            Clear, practical guides for your personal site, your work, and the way people discover both.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10" aria-label="Latest articles">
        <article className="max-w-4xl rounded-[28px] border border-[#173f35]/10 bg-white p-7 shadow-[0_18px_60px_rgba(23,63,53,0.06)] sm:p-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-[0.12em] text-[#527263]">
            <span>Website sharing</span>
            <span aria-hidden="true">/</span>
            <time dateTime="2026-12-16">December 16, 2026</time>
            <span aria-hidden="true">/</span>
            <span>9 min read</span>
          </div>
          <h2 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-[-0.035em] text-[#173f35] sm:text-4xl">
            <Link href="/blog/link-preview-not-showing-image" className="transition hover:text-[#527263]">
              Your link preview has no image: how to fix it on iMessage, LinkedIn, Slack and WhatsApp
            </Link>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#435d53]">
            Follow the whole chain from your page tags to each app&apos;s crawler and cache, then use the right refresh step for every app.
          </p>
          <Link
            href="/blog/link-preview-not-showing-image"
            className="mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-[#173f35] underline decoration-[#9fcb52] decoration-2 underline-offset-4"
          >
            Read the troubleshooting guide
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </article>
      </section>
    </main>
  )
}
