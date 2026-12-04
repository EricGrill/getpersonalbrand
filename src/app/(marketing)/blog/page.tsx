import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical guides to building a personal website, sharing your work, and making your online presence easier to find.",
  alternates: { canonical: "/blog" },
}

const posts = [
  {
    href: "/blog/link-in-bio-vs-personal-website",
    category: "Personal websites",
    title: "Link in bio vs. personal website: when a link page stops being enough",
    description:
      "A four-question test to decide whether your Linktree is enough, whether you need a personal website, or whether one site can do both jobs.",
    date: "December 4, 2026",
    readTime: "8 min read",
  },
]

export default function BlogPage() {
  return (
    <main>
      <section className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#6b8f3d]">
            The GetPersonalBrand blog
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl font-extrabold leading-[1.02] tracking-[-0.05em] text-[#173f35] sm:text-6xl">
            A clearer home for your work online.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#527263]">
            Practical guides for choosing the right tools, telling your story, and helping the right people find you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20" aria-label="Latest articles">
        <div className="grid gap-6">
          {posts.map((post) => (
            <article
              key={post.href}
              className="rounded-[28px] border border-[#173f35]/10 bg-white p-7 shadow-[0_18px_50px_rgba(23,63,53,0.05)] sm:p-10"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#6b8f3d]">
                {post.category}
              </p>
              <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
                <Link href={post.href} className="transition hover:text-[#527263]">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#527263]">
                {post.description}
              </p>
              <div className="mt-7 flex flex-col gap-5 border-t border-[#173f35]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-semibold text-[#6b7e74]">
                  {post.date} <span aria-hidden="true">·</span> {post.readTime}
                </p>
                <Link
                  href={post.href}
                  className="group inline-flex items-center gap-2 text-sm font-extrabold text-[#173f35]"
                >
                  Read the guide
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
