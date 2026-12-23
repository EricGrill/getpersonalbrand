import { readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { blogPosts, formatBlogDate } from "@/lib/blog"
import BlogPage, { metadata } from "./page"

import Article0 from "./contact-form-vs-email-address/page"
import Article1 from "./one-page-electronic-press-kit/page"
import Article2 from "./personal-website-analytics/page"
import Article3 from "./personal-website-on-resume/page"
import Article4 from "./portfolio-for-non-designers/page"
import Article5 from "./what-not-to-put-on-your-personal-website/page"
import Article6 from "./what-to-put-on-a-personal-website/page"

const pages: Record<string, React.ComponentType> = {
  "contact-form-vs-email-address": Article0,
  "one-page-electronic-press-kit": Article1,
  "personal-website-analytics": Article2,
  "personal-website-on-resume": Article3,
  "portfolio-for-non-designers": Article4,
  "what-not-to-put-on-your-personal-website": Article5,
  "what-to-put-on-a-personal-website": Article6,
}

describe("blog", () => {
  it("registers every article exactly once with complete metadata", () => {
    const slugs = blogPosts.map((post) => post.slug)
    const directories = readdirSync(new URL(".", import.meta.url), { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    expect([...slugs].sort()).toEqual(directories.sort())
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs).toHaveLength(7)
    for (const post of blogPosts) {
      expect(post.title).toBeTruthy()
      expect(post.description).toBeTruthy()
      expect(post.author).toBeTruthy()
      expect(post.readingTime).toBeGreaterThan(0)
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(formatBlogDate(post.date)).not.toBe("Invalid Date")
    }
  })

  it("lists each article with summary and date, newest first", () => {
    const html = renderToStaticMarkup(<BlogPage />)
    expect(metadata.alternates?.canonical).toBe("/blog")
    expect(blogPosts.map((post) => post.date)).toEqual(blogPosts.map((post) => post.date).sort().reverse())
    let previousPosition = -1
    for (const post of blogPosts) {
      const position = html.indexOf(`href="/blog/${post.slug}"`)
      expect(position).toBeGreaterThan(previousPosition)
      previousPosition = position
      expect(html).toContain(renderToStaticMarkup(<>{post.title}</>))
      expect(html).toContain(renderToStaticMarkup(<>{post.description}</>))
      expect(html).toContain(`<time dateTime="${post.date}">`)
    }
  })

  it.each(blogPosts)("gives $slug a blog breadcrumb and final signup CTA", (post) => {
    const Page = pages[post.slug]
    const html = renderToStaticMarkup(<Page />)
    expect(html).toContain('aria-label="Breadcrumb"')
    expect(html).toContain('href="/blog"')
    expect(html).toContain('aria-current="page"')
    const cta = html.match(/<a[^>]*href="\/register"[^>]*>Build your free site/)
    expect(cta).not.toBeNull()
    expect(cta!.index).toBeGreaterThan(html.indexOf("</article>"))
  })
})
