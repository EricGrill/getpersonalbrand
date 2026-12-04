import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Check, Link2, Search, UserRound } from "lucide-react"

const title = "Link in bio vs. personal website: when a link page stops being enough"
const description =
  "Already have a Linktree? Use four questions to decide whether a link in bio or a personal website fits your visitors, your work, and your goals."
const path = "/blog/link-in-bio-vs-personal-website"

export const metadata: Metadata = {
  title: "Link in Bio vs. Personal Website: When to Switch",
  description,
  keywords: [
    "link in bio vs personal website",
    "Linktree vs personal website",
    "do I need a personal website",
    "personal website for creators",
  ],
  alternates: { canonical: path },
  openGraph: {
    type: "article",
    url: path,
    title,
    description,
    publishedTime: "2026-12-04T00:00:00.000Z",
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
    title,
    description,
    images: ["/share-card.png"],
  },
}

const comparison = [
  {
    label: "Best for",
    linkPage: "Followers choosing their next destination",
    website: "New and existing visitors understanding you and your work",
  },
  {
    label: "Typical arrival",
    linkPage: "A social profile, post, or QR code",
    website: "Search, a referral, a business card, or a social profile",
  },
  {
    label: "Main job",
    linkPage: "Route attention to a shop, video, booking page, or another link",
    website: "Explain who you are, show what you have made, and create a next step",
  },
  {
    label: "Content depth",
    linkPage: "A short introduction and a focused list of links",
    website: "Room for an about section, projects, case studies, services, and articles",
  },
  {
    label: "Search opportunity",
    linkPage: "One page can be indexed, but has limited room to cover different topics",
    website: "Dedicated pages can answer different searches, though rankings are never guaranteed",
  },
  {
    label: "Upkeep",
    linkPage: "Minimal, especially when links change often",
    website: "Varies widely; a focused one-page site can stay simple",
  },
]

const questions = [
  {
    number: "01",
    question: "Where do your visitors come from?",
    context:
      "Look at your last ten meaningful visits, inquiries, or sales. Did they start with someone who already follows you, or with someone searching for a name, service, or topic?",
    linkPage: "Mostly your social profiles: a link page matches that journey.",
    website: "Search, referrals, or people checking you out after hearing your name: a website gives them more context.",
  },
  {
    number: "02",
    question: "Do you have work people need to see?",
    context:
      "A designer&apos;s projects, a photographer&apos;s images, a writer&apos;s clips, and a consultant&apos;s case studies all need more than a row of buttons.",
    linkPage: "No, visitors only need a shop, a latest post, or a booking link: keep the path short.",
    website: "Yes, the work helps people decide: put selected projects and useful details on your site.",
  },
  {
    number: "03",
    question: "Do people need your story before they hire or trust you?",
    context:
      "Some choices are simple transactions. Others depend on your experience, approach, credentials, and fit. A stranger cannot infer those from a destination list.",
    linkPage: "No, the offer is already clear from your content: a focused link page can be enough.",
    website: "Yes, people ask about your background or process: answer those questions once, on your site.",
  },
  {
    number: "04",
    question: "Do you want your own URL?",
    context:
      "A memorable address is easier to put on a résumé, podcast, slide, or business card. It also gives you one consistent destination to share.",
    linkPage: "A hosted profile address is fine for now: there is no need to add a site just for appearances.",
    website: "You want yourname.com or an equivalent branded address: choose a site setup that supports a custom domain.",
  },
]

export default function LinkInBioVsPersonalWebsitePage() {
  return (
    <main>
      <article>
        <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
          <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
            <nav aria-label="Breadcrumb" className="mb-9 text-xs font-bold uppercase tracking-[0.16em] text-[#527263]">
              <Link href="/blog" className="transition hover:text-[#173f35]">
                Blog
              </Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span>Personal websites</span>
            </nav>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#6b8f3d]">
              A practical decision guide
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.06] tracking-[-0.05em] text-[#173f35] sm:text-6xl">
              Link in bio vs. personal website: when a link page stops being enough
            </h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-[#527263]">
              You already have a Linktree. Do you need a real website too? The answer depends less on features and more on who is visiting and what they need from you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#6b7e74]">
              <span>By GetPersonalBrand</span>
              <span aria-hidden="true">·</span>
              <time dateTime="2026-12-04">December 4, 2026</time>
              <span aria-hidden="true">·</span>
              <span>8 min read</span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
          <aside className="rounded-[24px] border border-[#9cb77b]/35 bg-[#eef5e5] p-6 sm:p-8" aria-labelledby="quick-answer">
            <h2 id="quick-answer" className="text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">
              The short answer
            </h2>
            <div className="mt-4 space-y-4 text-base leading-8 text-[#435d53]">
              <p>
                <strong className="font-extrabold text-[#173f35]">A link page is enough</strong> when your visitors already follow you and mainly need to reach a shop, a new post, a booking form, or another destination.
              </p>
              <p>
                <strong className="font-extrabold text-[#173f35]">A personal website becomes useful</strong> when strangers need to find you, understand your story, inspect your work, or decide whether to hire you. That does not have to mean maintaining two tools or building a large multi-page site.
              </p>
            </div>
          </aside>

          <div className="mt-10 space-y-5 text-base leading-8 text-[#435d53] sm:text-lg">
            <p>
              Most comparisons of link-in-bio tools and websites come from companies selling one of them. GetPersonalBrand makes personal websites, so we have a point of view too. Instead of pretending otherwise, this guide includes a genuine case for keeping a simple link page and a test you can apply to your own situation.
            </p>
            <p>
              Start with the visitor, not the feature list. The same person can want a quick menu after tapping your Instagram profile and a detailed body of work when a client sends them your name.
            </p>
          </div>

          <section className="mt-16" aria-labelledby="different-jobs">
            <div className="flex items-center gap-3 text-[#6b8f3d]">
              <Link2 className="size-5" aria-hidden="true" />
              <p className="text-xs font-extrabold uppercase tracking-[0.18em]">Two different jobs</p>
            </div>
            <h2 id="different-jobs" className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
              A link page is a menu. A website is the place you are inviting people into.
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-[#435d53]">
              <p>
                A link-in-bio page serves people who arrive with context. They saw your video, read your post, or heard you on a podcast. They already know why they came. A good link page gets them to the relevant destination without making them search for it.
              </p>
              <p>
                A personal website can serve that same quick visit, but it also helps someone with much less context. A recruiter, potential client, collaborator, or journalist can learn who you are, see what you have made, and decide what to do next without leaving to assemble the story from six other platforms.
              </p>
              <p>
                This is why the choice is not really <em>simple versus professional</em>. It is <strong className="font-extrabold text-[#173f35]">routing versus understanding</strong>. If routing is the whole job, keep it simple. If understanding matters, give the visitor enough substance to understand you.
              </p>
            </div>
          </section>

          <section className="mt-16" aria-labelledby="comparison">
            <h2 id="comparison" className="text-3xl font-extrabold tracking-[-0.04em] text-[#173f35] sm:text-4xl">
              Link in bio vs. personal website at a glance
            </h2>
            <p className="mt-4 text-base leading-8 text-[#435d53]">
              This compares a basic link page with a personal website. Individual products vary, and some link-in-bio tools now offer storefronts, forms, or extra pages.
            </p>
            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm leading-6">
                <caption className="sr-only">Comparison of a basic link-in-bio page and a personal website</caption>
                <thead className="bg-[#173f35] text-white">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-extrabold">Compare</th>
                    <th scope="col" className="px-5 py-4 font-extrabold">Basic link page</th>
                    <th scope="col" className="px-5 py-4 font-extrabold">Personal website</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#173f35]/10 text-[#435d53]">
                  {comparison.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className="bg-[#f2f4ee] px-5 py-4 font-extrabold text-[#173f35]">{row.label}</th>
                      <td className="px-5 py-4">{row.linkPage}</td>
                      <td className="px-5 py-4">{row.website}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-16" aria-labelledby="self-test">
            <div className="flex items-center gap-3 text-[#6b8f3d]">
              <UserRound className="size-5" aria-hidden="true" />
              <p className="text-xs font-extrabold uppercase tracking-[0.18em]">Your situation, not someone else&apos;s</p>
            </div>
            <h2 id="self-test" className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#173f35] sm:text-4xl">
              The four-question self-test
            </h2>
            <p className="mt-4 text-base leading-8 text-[#435d53]">
              Do not add up a score. Look for the visitor need that your current page cannot meet.
            </p>
            <ol className="mt-8 space-y-5">
              {questions.map((item) => (
                <li key={item.number} className="rounded-[24px] border border-[#173f35]/10 bg-white p-6 sm:p-8">
                  <span className="text-xs font-black tracking-[0.16em] text-[#6b8f3d]">{item.number}</span>
                  <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-[#173f35]">
                    {item.question}
                  </h3>
                  <p className="mt-4 text-base leading-8 text-[#435d53]">{item.context}</p>
                  <div className="mt-5 grid gap-3 text-sm leading-7 sm:grid-cols-2">
                    <p className="rounded-2xl bg-[#f2f4ee] p-4 text-[#435d53]">
                      <strong className="mb-1 block font-extrabold text-[#173f35]">Lean link page</strong>
                      {item.linkPage}
                    </p>
                    <p className="rounded-2xl bg-[#e9edff] p-4 text-[#435d53]">
                      <strong className="mb-1 block font-extrabold text-[#173f35]">Lean personal website</strong>
                      {item.website}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 rounded-2xl border-l-4 border-[#6b8f3d] bg-[#f2f4ee] p-5 text-base leading-8 text-[#435d53]">
              <strong className="font-extrabold text-[#173f35]">How to read your answers:</strong> if all four point toward a link page, keep it. If search, visible work, or your story matters, a personal website will do a job your link list cannot. Wanting your own URL does not require a large site; a focused one-page website can be enough.
            </div>
          </section>

          <section className="mt-16" aria-labelledby="missing">
            <h2 id="missing" className="text-3xl font-extrabold tracking-[-0.04em] text-[#173f35] sm:text-4xl">
              What a pure link page leaves out
            </h2>
            <div className="mt-7 space-y-6">
              <div>
                <h3 className="text-xl font-extrabold text-[#173f35]">Your story stays somewhere else</h3>
                <p className="mt-2 text-base leading-8 text-[#435d53]">
                  A short profile line can say what you do. It cannot comfortably explain your background, point of view, process, and fit. You can link to an about page elsewhere, but then the visitor is still leaving the link page to get the context they need.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-[#173f35]">Your proof becomes another click</h3>
                <p className="mt-2 text-base leading-8 text-[#435d53]">
                  A portfolio link says, in effect, go somewhere else to see whether I am good at this. Showing selected work beside your introduction shortens that evaluation. It also lets you choose the projects that support the work you want next, rather than displaying everything equally.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-[#173f35]">You have fewer useful search results</h3>
                <p className="mt-2 text-base leading-8 text-[#435d53]">
                  A link page can appear when someone searches your name, and some providers offer search settings. But a single list of destinations gives search engines and visitors little information about your projects, services, and expertise. A website can give each important topic a useful title, explanation, and page. That creates an opportunity to appear in relevant searches, not a promise of a ranking.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-16 rounded-[28px] bg-[#173f35] p-7 text-white sm:p-10" aria-labelledby="keep-link-page">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The counterpoint</p>
            <h2 id="keep-link-page" className="mt-4 text-3xl font-extrabold tracking-[-0.04em]">
              When you should keep a pure link page
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-white/75">
              <p>
                Imagine a creator whose posts send people to one shop. Their followers already know them, the offer changes often, and nobody needs a long biography before buying a sticker pack or downloading a preset. A page with a shop link, a latest-release link, and a contact link may be the best possible setup.
              </p>
              <p>
                The same logic applies when you are testing an offer or short on time. A clear page that exists is more useful than an unfinished website with empty project placeholders. Build for the audience and job you have now, not for an imaginary future feature checklist.
              </p>
              <p>
                There is also a useful warning in this <a href="https://www.indiehackers.com/post/is-a-link-in-bio-page-better-than-a-website-da3864a21d" target="_blank" rel="noreferrer" className="font-bold text-[#d8ff8d] underline underline-offset-4">Indie Hackers discussion</a>: the platform matters less than a clear message. A sharp headline and an obvious next step on a link page beat a beautiful website that never explains what you do. Switching tools will not fix vague positioning.
              </p>
            </div>
          </section>

          <section className="mt-16" aria-labelledby="one-site">
            <div className="flex items-center gap-3 text-[#6b8f3d]">
              <Search className="size-5" aria-hidden="true" />
              <p className="text-xs font-extrabold uppercase tracking-[0.18em]">You do not need two destinations</p>
            </div>
            <h2 id="one-site" className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#173f35] sm:text-4xl">
              The one-site option: use your personal website as your link in bio
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-[#435d53]">
              <p>
                The choice is not limited to a plain link list or a sprawling multi-page website. A focused personal site can put your important links, short story, selected work, and contact option on one page. Its URL can still go in every social bio.
              </p>
              <p>
                That arrangement preserves the short path for followers. Your latest release or shop can be the first prominent link. It also gives strangers a way to go deeper without sending them to a separate platform. You manage one page, and the same address works on social profiles, email signatures, résumés, and business cards.
              </p>
              <p>
                GetPersonalBrand was built for this middle ground. You can combine <Link href="/#three-sites-become-one" className="font-bold text-[#365f50] underline underline-offset-4">your links, about page, and portfolio</Link> on one free site, arrange the sections yourself, and connect a custom domain when you want your own URL.
              </p>
            </div>
            <div className="mt-7 rounded-[24px] border border-[#173f35]/10 bg-white p-6 sm:p-8">
              <h3 className="text-xl font-extrabold text-[#173f35]">A useful one-page order</h3>
              <ul className="mt-5 space-y-4 text-base leading-7 text-[#435d53]">
                {[
                  "Start with your name, what you do, and who you do it for.",
                  "Put the one or two links visitors want most near the top.",
                  "Add a short about section that answers why you do the work and why you are credible.",
                  "Show a small selection of relevant work, with enough detail to understand each project.",
                  "End with a clear way to contact, book, buy from, or follow you.",
                ].map((step) => (
                  <li key={step} className="flex gap-3">
                    <Check className="mt-1 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-16" aria-labelledby="decision">
            <h2 id="decision" className="text-3xl font-extrabold tracking-[-0.04em] text-[#173f35] sm:text-4xl">
              Make the smallest change that fixes the real gap
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-[#435d53]">
              <p>
                If followers can already find what they need, do not build a website out of guilt. Improve the wording and order of your links instead.
              </p>
              <p>
                If people keep asking what you do, where to see your work, or why they should trust you, your link page has stopped being enough. Add the missing context on a personal site. Then use that site as your bio link, so you improve the visitor experience without adding another destination to maintain.
              </p>
            </div>
            <div className="mt-8 rounded-[26px] bg-[#d8ff8d] p-7 text-[#173f35] sm:p-9">
              <h3 className="text-2xl font-extrabold tracking-[-0.035em]">Ready for more than a list of links?</h3>
              <p className="mt-3 max-w-xl text-base leading-7 text-[#496238]">
                Build a free personal website with your links, story, and best work, then use its URL as the link in your bio.
              </p>
              <Link href="/register" className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]">
                Build your free site
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <footer className="mt-16 border-t border-[#173f35]/10 pt-10">
            <h2 className="text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">Sources and other perspectives</h2>
            <p className="mt-3 text-sm leading-7 text-[#527263]">
              We reviewed vendor guides and an independent discussion while developing this comparison. Vendor features change, so check current plans before choosing a tool.
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-[#435d53]">
              <li>
                <a href="https://linktr.ee/blog/do-i-need-a-website" target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 font-bold text-[#365f50] underline underline-offset-4">
                  Linktree: Do you need a website?
                  <ArrowUpRight className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://unil.ink/blog/link-in-bio-vs-personal-website" target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 font-bold text-[#365f50] underline underline-offset-4">
                  UniLink: Link in Bio vs Personal Website
                  <ArrowUpRight className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://stan.store/blog/link-in-bio-vs-website/" target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 font-bold text-[#365f50] underline underline-offset-4">
                  Stan: Link-in-Bio Storefront vs Website
                  <ArrowUpRight className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://www.indiehackers.com/post/is-a-link-in-bio-page-better-than-a-website-da3864a21d" target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 font-bold text-[#365f50] underline underline-offset-4">
                  Indie Hackers: Is a link in bio page better than a website?
                  <ArrowUpRight className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </footer>
        </div>
      </article>
    </main>
  )
}
