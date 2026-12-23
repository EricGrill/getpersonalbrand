export type BlogPost = {
  slug: string
  title: string
  description: string
  date: string
  author: string
  /** Estimated reading time in minutes. */
  readingTime: number
}

// Register published articles here; the index and sitemap share this list.
const posts: BlogPost[] = [
  {
    slug: "contact-form-vs-email-address",
    title: "Contact form vs email address: what belongs on your personal site?",
    description: "Compare contact forms and public email addresses on spam, trust, and friction, then set up both with a separate alias and a form that does not hide your main address.",
    date: "2026-12-16",
    author: "GetPersonalBrand",
    readingTime: 9,
  },
  {
    slug: "one-page-electronic-press-kit",
    title: "How to make a one-page electronic press kit for your music",
    description: "Build a free one-page electronic press kit with your bio, best track, live video, press photos, shows, and booking details, plus a PDF for applications.",
    date: "2026-12-16",
    author: "GetPersonalBrand",
    readingTime: 8,
  },
  {
    slug: "personal-website-analytics",
    title: "Personal website analytics: the 4 numbers worth checking and what to change when they move",
    description: "A one-person site doesn't need 20 KPIs. Check views, link clicks, referrers and devices, learn what a change usually means, and make one edit based on it.",
    date: "2026-12-08",
    author: "GetPersonalBrand",
    readingTime: 7,
  },
  {
    slug: "personal-website-on-resume",
    title: "Should you put a personal website on your resume? Where it goes and how to tell if recruiters open it",
    description: "When a personal website helps a job application and when it doesn't, exactly where to put the link on your resume, LinkedIn and email signature, and how to check whether anyone opened it.",
    date: "2026-12-08",
    author: "GetPersonalBrand",
    readingTime: 8,
  },
  {
    slug: "portfolio-for-non-designers",
    title: "A portfolio when your work isn't visual: PMs, writers, engineers, analysts",
    description: "Build a portfolio for non designers with one case-study formula: problem, your role, what you did, and what changed. Includes examples for PMs, writers, engineers, and analysts.",
    date: "2026-12-20",
    author: "GetPersonalBrand",
    readingTime: 8,
  },
  {
    slug: "what-not-to-put-on-your-personal-website",
    title: "What not to put on your personal website: a privacy checklist before you publish",
    description: "A pre-publish privacy checklist for a personal site: address, birthday, phone, photo geotags, other people's details, confidential client work, and an email alias. Each item includes what to do instead.",
    date: "2026-12-20",
    author: "GetPersonalBrand",
    readingTime: 8,
  },
  {
    slug: "what-to-put-on-a-personal-website",
    title: "What to put on a personal website: a section-by-section checklist for a one-page site",
    description: "Five sections, top to bottom: hero, about, links, selected work, contact. What to write in each, how long it should be, one common mistake, and a worksheet to fill in before you open a builder.",
    date: "2026-12-08",
    author: "GetPersonalBrand",
    readingTime: 8,
  },
]

export const blogPosts: readonly BlogPost[] = [...posts].sort(
  (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
)

export function getBlogPost(slug: string): BlogPost {
  const post = blogPosts.find((post) => post.slug === slug)
  if (!post) throw new Error(`Unregistered blog post: ${slug}`)
  return post
}

export function formatBlogDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  })
}
