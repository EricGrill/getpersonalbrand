import type { Metadata } from "next"
import Link from "next/link"
import { blogPosts, formatBlogDate } from "@/lib/blog"

const title = "Personal website guides | GetPersonalBrand Blog"
const description = "Practical guides to building, sharing, and improving your personal website."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", type: "website" },
}

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      <header className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263]">GetPersonalBrand guides</p>
        <h1 className="mt-4 text-5xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-6xl">The blog</h1>
        <p className="mt-6 text-lg leading-8 text-[#527263]">{description}</p>
      </header>
      <ul className="mt-12 divide-y divide-[#173f35]/15">
        {blogPosts.map((post) => (
          <li key={post.slug} className="py-8 first:pt-0">
            <article>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#527263]">
                <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
                <span>{post.author}</span>
                <span>{post.readingTime} min read</span>
              </p>
              <h2 className="mt-3 text-2xl font-extrabold leading-snug tracking-[-0.025em] text-[#173f35]">
                <Link href={`/blog/${post.slug}`} className="underline-offset-4 hover:underline">{post.title}</Link>
              </h2>
              <p className="mt-3 leading-7 text-[#527263]">{post.description}</p>
            </article>
          </li>
        ))}
      </ul>
    </main>
  )
}
