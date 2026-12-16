import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/creator-media-kit"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "How to build a creator media kit as a page on your own site"
const description =
  "Learn what brands look for in a creator media kit, build a one-page layout on your own site, present honest metrics, and use a PDF only when required."

export const metadata: Metadata = {
  title: { absolute: "Creator Media Kit: A One-Page Website Layout" },
  description,
  keywords: [
    "creator media kit",
    "influencer media kit",
    "media kit website",
    "what to include in a media kit",
    "creator media kit template",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title,
    description,
    publishedTime: "2026-12-16T00:00:00.000Z",
    modifiedTime: "2026-12-16T00:00:00.000Z",
    authors: ["GetPersonalBrand"],
    images: [
      {
        url: "/share-card.png",
        width: 1200,
        height: 630,
        alt: "GetPersonalBrand. One site. All of you.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Creator Media Kit: A One-Page Website Layout",
    description,
    images: ["/share-card.png"],
  },
}

const brandChecks = [
  {
    title: "Audience fit",
    text: "Show who watches, reads, or listens. Include the main age ranges, locations, and interests available in your platform analytics, then explain who your content is for in plain language. A small, relevant audience can be a better fit than a large, broad one.",
  },
  {
    title: "Engagement and typical performance",
    text: "Give a recent engagement rate, average views or reach, and the period behind those numbers. Add context such as the number of posts in an average. A single viral post is useful evidence, but it should not stand in for typical results.",
  },
  {
    title: "Relevant past partnerships",
    text: "Show two or three examples that resemble the work you want next. Name the deliverables, link to the published content where permitted, and report a result only when you can verify it. Logos without context leave the reviewer guessing.",
  },
  {
    title: "Rates or a clear pricing next step",
    text: "List starting rates by deliverable, or write Rates on request if you prefer to quote after learning the scope. Either approach should make the available formats clear and give the brand a direct way to ask for a quote.",
  },
  {
    title: "A reliable contact route",
    text: "Use a professional email address or a working inquiry form. Keep it visible near the end of the page and test it in a logged-out browser. Do not make a potential partner send a social direct message just to find your business contact.",
  },
]

const pageBlocks = [
  {
    number: "01",
    name: "Hero: identify yourself and your niche",
    tasks: [
      "Use your name or creator brand, one specific headline, and a current photo.",
      "Say what you make and who it helps, for example: Practical cooking videos for beginners with tiny kitchens.",
      "Keep the introduction short. The first screen should establish identity and relevance before the detailed numbers.",
    ],
  },
  {
    number: "02",
    name: "About: introduce the audience and dated metrics",
    tasks: [
      "Write a short bio covering your niche, point of view, location if relevant, and the kind of partnerships you welcome.",
      "Add audience demographics and typical performance as plain text, with the source and checked date beside each group of numbers.",
      "If you want pricing separate from the bio, add another About block titled Partnerships and rates.",
    ],
  },
  {
    number: "03",
    name: "Portfolio: turn past work into short case studies",
    tasks: [
      "Choose two or three strong projects rather than every collaboration you have completed.",
      "For each item, name the brand or content series, your deliverables, the publication date, and a verified result or concrete output.",
      "Use the image field for a content still or a cropped analytics screenshot, and link to the live campaign when you have permission.",
    ],
  },
  {
    number: "04",
    name: "Links: make platform checks easy",
    tasks: [
      "Link only the platforms you actively maintain, using clear labels such as YouTube channel or Instagram portfolio.",
      "Add direct links to your best relevant content if those examples are not already in Portfolio items.",
      "Open every link in a logged-out browser and remove broken, duplicate, or abandoned profiles.",
    ],
  },
  {
    number: "05",
    name: "Contact: close with a partnership inquiry",
    tasks: [
      "Title the block Brand partnerships so its purpose is obvious.",
      "Add the email address you actually monitor, enable the inquiry form if you want it, and include a calendar link only if calls are part of your process.",
      "Invite a useful inquiry: share the campaign goal, deliverables, timing, budget range, and usage requirements.",
    ],
  },
]

const metricRules = [
  {
    title: "Date every number",
    text: "Write Checked December 16, 2026 or a precise reporting period such as November 16 to December 15, 2026. A follower count without a date becomes difficult to trust and difficult to maintain.",
  },
  {
    title: "Name the source and definition",
    text: "Say whether a number came from Instagram Insights, TikTok Analytics, YouTube Studio, or another platform. If you calculate engagement, name the inputs and formula instead of presenting an unexplained percentage.",
  },
  {
    title: "Keep the exact value",
    text: "Do not turn 8,742 into 9,000 or 3.27% into 4%. Use the exact figure shown in your analytics. If you calculate an average, keep a sensible decimal precision and save the underlying numbers.",
  },
  {
    title: "Add evidence, not decoration",
    text: "A cropped analytics screenshot can support a figure and its reporting period. Remove private customer details, unrelated notifications, and other sensitive information before uploading it. A screenshot supports your text; it does not replace readable numbers.",
  },
]

const pitchSteps = [
  "Record the brand, date sent, contact, and the exact media kit URL in your own pitch tracker.",
  "Before sending, open the public page on your phone and in a logged-out browser. Test every platform, portfolio, email, and form link.",
  "After the pitch, check GetPersonalBrand Analytics for page views per day, unique visitors, referrers, and link clicks over the relevant 7-day or 30-day window.",
  "Compare activity around the recorded pitch dates, but treat it only as a weak signal. A view does not prove that the recipient opened your email or read the page.",
  "Base follow-up decisions on replies and your normal outreach process, not on page views alone. Analytics cannot identify a specific brand or recipient.",
]

const finalChecklist = [
  "The bio says who you are, what you create, and who your content serves.",
  "Audience and performance figures have sources, reporting periods, and checked dates.",
  "Exact numbers match your analytics, with no rounding up or unsupported growth claims.",
  "Two or three Portfolio items show relevant work, your role, and only verified results.",
  "Rates or Rates on request appears near the partnership details, with available deliverables clear.",
  "Platform links work, the contact route is tested, and private details are removed from screenshots.",
  "Any PDF you still need matches the public page and has a fresh checked date.",
]

function ArticleSection({ id, title: sectionTitle, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-[#173f35]/10 py-12 sm:py-16" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
        {sectionTitle}
      </h2>
      <div className="mt-6 space-y-5 text-[17px] leading-8 text-[#435d53]">{children}</div>
    </section>
  )
}

export default function CreatorMediaKitPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: "2026-12-16",
    dateModified: "2026-12-16",
    mainEntityOfPage: articleUrl,
    author: { "@type": "Organization", name: "GetPersonalBrand" },
    publisher: { "@type": "Organization", name: "GetPersonalBrand" },
    image: "https://getpersonalbrand.com/share-card.png",
  }

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <Link
            href="/"
            className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] transition hover:text-[#173f35]"
          >
            GetPersonalBrand guides
          </Link>
          <p className="mt-9 text-xs font-extrabold uppercase tracking-[0.2em] text-[#6b8f3d]">
            One link, updated in one place
          </p>
          <h1 className="mt-5 max-w-4xl text-[42px] font-extrabold leading-[1.04] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            Give brands a fast way to check your audience, work, pricing, and contact details without maintaining another static PDF after every change.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#6b7e74]">
            <span>By GetPersonalBrand</span>
            <span aria-hidden="true">·</span>
            <time dateTime="2026-12-16">December 16, 2026</time>
            <span aria-hidden="true">·</span>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 max-w-3xl text-3xl font-extrabold tracking-[-0.04em]">
              A creator media kit is a concise pitch asset: who you are, who you reach, what you have made, and how to work with you.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
              Make it a public page or a clearly labeled media kit section on your own site. Use About for your bio and dated metrics, Portfolio for past brand work, Links for active platforms, and Contact for inquiries. Add a Hero so the first screen immediately identifies you and your niche.
            </p>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
              A live URL lets you update the numbers, examples, and rates once before the next pitch. Keep a PDF only when an application or upload form specifically requires a file.
            </p>
          </div>
        </section>

        <ArticleSection id="why-web-page" title="Why put your media kit on your own site?">
          <p>
            A PDF is a snapshot. When your audience changes or you finish a stronger campaign, the file you sent last month still contains the old version. A web page gives you one canonical link to maintain, while your portfolio and contact route remain beside the pitch.
          </p>
          <p>
            This does not mean a web page automatically updates social statistics. Unless a tool explicitly syncs them, you still need to check platform analytics and revise the page. The advantage is that every future visitor sees the same current version, not separate attachments with different dates.
          </p>
          <p>
            Your media kit also should not replace a pitch. Lead with a relevant campaign idea, then use the page as supporting evidence. A useful kit answers the reviewer&rsquo;s practical questions without asking them to assemble your story from several profiles.
          </p>
        </ArticleSection>

        <ArticleSection id="brand-checks" title="What brands look for in a creator media kit">
          <p>
            Reviewers need to assess fit, evidence, scope, and the next step. Their exact process varies, but these five checks belong in a prominent, scannable order.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {brandChecks.map((item, index) => (
              <li key={item.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{item.title}</h3>
                </div>
                <p className="mt-4 text-base leading-7 text-[#435d53]">{item.text}</p>
              </li>
            ))}
          </ol>
          <p>
            Follower count can provide context, but it does not answer all five checks. Put audience relevance, typical performance, and usable work beside it so the page does not depend on one large number.
          </p>
        </ArticleSection>

        <ArticleSection id="one-page-layout" title="The one-page creator media kit layout">
          <p>
            On a{" "}
            <Link href="/" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              free GetPersonalBrand site
            </Link>
            , arrange existing blocks in this order. It is a complete one-page layout, not a promise of a separate media kit template or a social statistics integration.
          </p>
          <div className="mt-8 space-y-5">
            {pageBlocks.map((block) => (
              <section key={block.name} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="pt-1 text-xs font-black text-[#6b8f3d]">{block.number}</span>
                  <div>
                    <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{block.name}</h3>
                    <ul className="mt-5 space-y-3 border-t border-[#173f35]/10 pt-5">
                      {block.tasks.map((task) => (
                        <li key={task} className="flex gap-3 text-base leading-7 text-[#435d53]">
                          <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            ))}
          </div>
          <aside className="rounded-2xl border border-[#173f35]/10 bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
            <strong className="font-extrabold text-[#173f35]">A note about stats:</strong> GetPersonalBrand does not currently have a dedicated stats block or automatic social metric syncing. Put dated metrics in About text or Portfolio descriptions. Add a supporting analytics screenshot as a Portfolio image when useful.
          </aside>
        </ArticleSection>

        <ArticleSection id="honest-metrics" title="Present metrics honestly">
          <p>
            Accurate, dated numbers are more useful than impressive-looking claims that a reviewer cannot interpret. Build a small update habit instead of choosing the most flattering possible figure.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {metricRules.map((rule) => (
              <section key={rule.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
                <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">{rule.title}</h3>
                <p className="mt-3 text-base leading-7">{rule.text}</p>
              </section>
            ))}
          </div>
          <div className="rounded-3xl bg-[#173f35] p-6 text-white sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#d8ff8d]">Fictional copy template</p>
            <div className="mt-4 space-y-2 text-base leading-7 text-white/80">
              <p>Audience and performance, checked December 16, 2026</p>
              <p>YouTube: 8,742 subscribers. Average views: 12,430 across the latest 10 public videos.</p>
              <p>Audience: 63% United States; 58% ages 25 to 34. Source: YouTube Studio, 28 days ending December 15, 2026.</p>
            </div>
            <p className="mt-5 border-t border-white/15 pt-5 text-sm leading-6 text-white/60">
              These names and figures illustrate formatting only. Replace them with your real platform, source, period, and values. Do not copy the example numbers into your own kit.
            </p>
          </div>
          <p>
            If you report engagement rate, keep the formula consistent across platforms only when the inputs are genuinely comparable. For example, dividing total interactions by followers and dividing interactions by reach answer different questions. Label which one you used and the posts included in the calculation.
          </p>
        </ArticleSection>

        <ArticleSection id="past-work" title="Show past work without overstating the result">
          <p>
            A useful Portfolio entry answers four questions: who was it for, what did you make, when did it run, and what happened? A campaign description might be: Three short-form videos and five story frames for a spring product launch, published in April 2026. Then add a verified result and its source if you have one.
          </p>
          <p>
            Do not claim that your content caused a sales increase unless the brand supplied evidence that supports that statement. If you only know your own views, clicks, or code redemptions, report those specifically. Ask permission before publishing private campaign data, client feedback, or work that is not yet public.
          </p>
          <p>
            No paid partnerships yet? Show your best organic content and explain the creative choices. You can also make a clearly labeled spec project for a product you already use. Never present speculative work as commissioned work. A small, honest portfolio is stronger than an inflated client history.
          </p>
        </ArticleSection>

        <ArticleSection id="rates" title="Include rates or Rates on request">
          <p>
            Public starting rates can filter out poor-fit inquiries and make a simple campaign easier to price. List them by deliverable, such as one short-form video, a three-frame story set, or a multi-platform package. Explain what the starting price includes so two different deliverables are not compared as if they were identical.
          </p>
          <p>
            If your pricing depends on scope, write <strong className="font-extrabold text-[#173f35]">Rates on request</strong> and list the formats you offer. Ask about campaign dates, deliverables, revision rounds, paid usage, and exclusivity before quoting when those details affect the work. Either option is valid; an ambiguous price list is not.
          </p>
        </ArticleSection>

        <ArticleSection id="pdf" title="Keep a PDF only for forms that need an upload">
          <p>
            Some marketplaces, festival applications, and partnership forms require a document rather than a URL. For those cases, create a separate PDF in your document or design tool. GetPersonalBrand does not currently provide a one-click media kit PDF export, so do not build your workflow around a button that is not there.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Keep the PDF short and copy the current bio, dated metrics, selected work, rates approach, and contact details from the public page.</li>
            <li>Include the live media kit URL and make portfolio and platform links clickable. Test them in the exported file.</li>
            <li>Check readability and pagination on a phone and laptop. Remove weaker material instead of shrinking text to fit.</li>
            <li>Use a clear filename such as CreatorName-Media-Kit-2026.pdf, and regenerate the file whenever its contents become stale.</li>
          </ol>
          <p>
            When a form accepts a link, send the live page. When it requires an upload, use the PDF. This keeps the document as a fallback rather than a second asset you must maintain for every pitch.
          </p>
        </ArticleSection>

        <ArticleSection id="measure-pitches" title="Watch page views after each pitch, with the right caveat">
          <p>
            Analytics can help you notice activity around an outreach campaign, but it cannot turn an anonymous visit into proof of interest from a particular company. Use the following process without reading more into the data than it contains.
          </p>
          <ol className="mt-8 list-none space-y-4 pl-0">
            {pitchSteps.map((step, index) => (
              <li key={step} className="flex gap-4 rounded-2xl border border-[#173f35]/10 bg-white p-5 sm:p-6">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">{index + 1}</span>
                <span className="text-base leading-7">{step}</span>
              </li>
            ))}
          </ol>
          <p>
            Link clicks can also show whether visitors open a platform or portfolio item. That may help you find confusing labels or weak examples over time. It still does not reveal who clicked, and a low-view period does not by itself explain why a brand did not reply.
          </p>
        </ArticleSection>

        <ArticleSection id="publish-checklist" title="Final check before you share the link">
          <ul className="mt-2 space-y-3 rounded-3xl bg-[#eef2e7] p-6 sm:p-8">
            {finalChecklist.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            Review the page before each important pitch and set a regular monthly check for the numbers and links. When a campaign ends, add its strongest reusable evidence. When a platform becomes inactive, remove it. Your media kit is current because you maintain it, not because it lives on the web.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263]">Your next pitch needs one current link</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Build your creator media kit into your own site.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Start a free GetPersonalBrand site and add your About, Portfolio, Links, and Contact sections. Update once, then share the same public URL.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Start your free media kit site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
