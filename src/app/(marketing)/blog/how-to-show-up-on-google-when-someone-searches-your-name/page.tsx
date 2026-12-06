import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/how-to-show-up-on-google-when-someone-searches-your-name"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "How to show up on Google when someone searches your name"
const description =
  "Use a 30-minute checklist to create a clear personal site, connect your profiles, and help people find the right you, even with a common name."

export const metadata: Metadata = {
  title: { absolute: "How to Show Up on Google When Someone Searches Your Name" },
  description,
  keywords: [
    "how to show up on google when someone searches your name",
    "google search my name",
    "common name search results",
    "personal website search visibility",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title,
    description,
    publishedTime: "2026-12-06T00:00:00.000Z",
    modifiedTime: "2026-12-06T00:00:00.000Z",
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
    title: "How to Show Up on Google When Someone Searches Your Name",
    description,
    images: ["/share-card.png"],
  },
}

const checklist = [
  {
    time: "Minutes 0 to 5",
    title: "Search yourself first",
    tasks: [
      'Open a private browser window. Search "Your Full Name" in quotes on Google and Bing.',
      "Repeat without quotes, then add your city or profession if the results are about other people.",
      "Note the useful results, outdated profiles, and missing current information on the first page.",
    ],
  },
  {
    time: "Minutes 5 to 12",
    title: "Make one clear home base",
    tasks: [
      "Create or update one public page with your full name, what you do, and a city or region you are comfortable sharing.",
      "Add a current photo, a short bio, a few representative links or projects, and a way to contact you.",
      "Publish the page and copy its public address. This is the page your other profiles will support.",
    ],
  },
  {
    time: "Minutes 12 to 17",
    title: "Use the same identity signals",
    tasks: [
      "Use the same public version of your name on your site and active professional or social profiles.",
      "Use the same current headshot where it makes sense so a searcher can recognize you from one result to the next.",
      "Correct old job titles, employers, locations, and bios. Do not create empty profiles just to fill the results page.",
    ],
  },
  {
    time: "Minutes 17 to 23",
    title: "Connect your profiles and site",
    tasks: [
      "Link from your site to the small set of profiles you actually maintain.",
      "Add your public site address to the website or bio field on each of those profiles.",
      "Where a profile allows additional links, connect your other active profiles too so visitors can confirm the same identity across them.",
      "Where an old profile is still useful, update it and add the same current site link instead of leaving conflicting information.",
    ],
  },
  {
    time: "Minutes 23 to 27",
    title: "Add context if your name is common",
    tasks: [
      "Put your field or city near your name, for example: Jordan Lee, UX designer in Portland.",
      "Choose one middle initial or established handle if you need another distinction, then use it consistently.",
      "Keep these details natural and accurate. Repeating your name or keywords unnaturally does not make a page more helpful.",
    ],
  },
  {
    time: "Minutes 27 to 30",
    title: "Start the indexing check",
    tasks: [
      "If you already have a verified Google Search Console property, inspect your public URL and select Request indexing.",
      "If you cannot verify ownership on your hosted address, skip that step. A published GPB site is already listed in the GetPersonalBrand sitemap.",
      "Set a reminder to search again in two weeks. Discovery, indexing, and ranking are separate steps with no guaranteed timetable.",
    ],
  },
]

const commonNameTips = [
  {
    title: "Add a field, not a slogan",
    text: "A specific role such as pastry chef, civil engineer, or Spanish tutor gives people useful context. Use the work you actually do, not a string of broad keywords.",
  },
  {
    title: "Add a place you are comfortable making public",
    text: "A city, region, or service area can distinguish you from someone with the same name elsewhere. You do not need to publish a street address or any location you would rather keep private.",
  },
  {
    title: "Choose one name variation",
    text: "If Jordan Lee brings up too many other people, Jordan M. Lee may be easier to distinguish. Use that version across your site and profiles. Switching between several initials, shortened names, and surnames removes the benefit.",
  },
  {
    title: "Reuse a handle people already know",
    text: "An established handle can connect your site and profiles even when it is not your exact legal name. Introduce it next to your real name so visitors can tell they have found the right person.",
  },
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

export default function ShowUpOnGooglePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: "2026-12-06",
    dateModified: "2026-12-06",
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
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            A practical 30-minute checklist for giving search engines and real people a clear, current page to connect with your name, including when lots of other people share it.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 6, 2026</span>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Give people one accurate page and make your other profiles agree with it.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              Publish a page with your name, work, general location, current photo, and useful links. Use the same identity details on your active profiles, then connect those profiles and your site in both directions. If your name is common, add a consistent field, city, middle initial, or handle.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              These steps make your identity clearer. They do not guarantee indexing, a particular position, or that Google will replace another result. The aim is to help someone recognize the right you, not to promise a ranking.
            </p>
          </div>
        </section>

        <ArticleSection id="checklist" title="Your 30-minute name-search checklist">
          <p>
            Start with the accounts and information you already control. You can finish the core cleanup in half an hour, although search engines will take longer to revisit and reassess the results.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {checklist.map((step, index) => (
              <li key={step.time} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-center gap-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                      {index + 1}
                    </span>
                    <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{step.title}</h3>
                  </div>
                  <span className="shrink-0 text-xs font-extrabold uppercase tracking-[0.1em] text-[#55732f] sm:pt-2">{step.time}</span>
                </div>
                <ul className="mt-5 space-y-3 border-t border-[#173f35]/10 pt-5">
                  {step.tasks.map((task) => (
                    <li key={task} className="flex gap-3 text-base leading-7 text-[#435d53]">
                      <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <aside className="rounded-2xl border border-[#173f35]/10 bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
            A private window reduces some obvious personalization from your signed-in browsing. It does not make results perfectly neutral, since factors such as location can still matter. Treat your search as a baseline, not a view that everyone else will share.
          </aside>
        </ArticleSection>

        <ArticleSection id="one-page" title="Why one page with your name and context helps">
          <p>
            A search for a person is a matching problem for both the search engine and the searcher. A page that says only &quot;Welcome&quot; or uses a nickname gives them little to work with. A page with your full name, profession, general location, photograph, and linked work provides several clues that belong to the same identity.
          </p>
          <p>
            Those clues also help a person choose between two results with the same name. The photograph is mainly a recognition aid for that human reader. The role and location explain why this Jordan Lee is different from another one. A few real projects or profiles add supporting evidence without turning the page into a keyword exercise.
          </p>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">What a published GPB site provides</h3>
            <p className="mt-4 text-base leading-7">
              Your public page uses your name, headline, and bio to create its search title and description. It also declares a preferred page address, called a canonical URL, so search engines have a clear version to evaluate. Published GPB sites are included in the GetPersonalBrand sitemap, which gives search engines another way to discover them.
            </p>
            <p className="mt-4 text-base leading-7">
              You still need to supply accurate content and publish the site. Metadata and a sitemap help with identification and discovery, but neither guarantees indexing or placement.
            </p>
          </div>
        </ArticleSection>

        <ArticleSection id="common-name" title="How to stand out when you have a common name">
          <p>
            Do not try to become a different person online. Add one or two stable details that separate your professional identity from everyone else with your name. The examples below use an imaginary Jordan Lee to illustrate the pattern.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {commonNameTips.map((tip) => (
              <section key={tip.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
                <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{tip.title}</h3>
                <p className="mt-3 text-base leading-7 text-[#435d53]">{tip.text}</p>
              </section>
            ))}
          </div>
          <p>
            Search the combination too. Try &quot;Jordan Lee UX designer&quot; and &quot;Jordan M. Lee Portland&quot; in addition to the name alone. You are checking whether a real person could find a distinguishing clue, not chasing an exact-match keyword formula.
          </p>
        </ArticleSection>

        <ArticleSection id="search-console" title="Search Console, waiting, and what to check next">
          <p>
            <a href="https://search.google.com/search-console/about" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">Google Search Console</a> can show what Google knows about a URL, but you must first prove ownership of the site or an appropriate parent property. Verification methods depend on what your host lets you edit. A custom-domain owner can use DNS verification; a hosted-page owner can use only a method the platform supports. Do not assume you can inspect a GPB address if you have no supported way to verify it.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>If you have a verified property, paste the complete public URL into the URL Inspection search bar.</li>
            <li>Review the indexing status and, if needed, run the live test to check the current page.</li>
            <li>Select Request indexing when the page is eligible. One request is enough; repeated submissions do not create a ranking promise.</li>
            <li>Return to URL Inspection to check progress, then repeat your name searches after allowing time for the results to change.</li>
          </ol>
          <p>
            <a href="https://support.google.com/webmasters/answer/9012289?hl=en" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">Google&apos;s URL Inspection guidance</a> says indexing often takes about a day but can take a week or two, and a request does not guarantee inclusion in the index. New GPB sites also carry a temporary noindex instruction for their first 24 hours, so wait past that initial period before requesting indexing.
          </p>
          <p>
            If the page becomes indexed but is not the first result for your name, that is not proof that the checklist failed. Search engines choose and order results using many signals. Keep the page current, maintain the genuine profiles that support it, and share your GPB address where people look for your work. You can improve the available evidence without controlling the outcome.
          </p>
        </ArticleSection>

        <ArticleSection id="old-results" title="When the result is old or belongs to someone else">
          <p>
            If an old profile belongs to you, sign in and update its name context, photo, bio, and website link. Remove obsolete information where the service allows it. Changing the source page is more useful than asking a search engine to guess which version is current.
          </p>
          <p>
            If a result belongs to another person with your name, you generally cannot and should not remove it. Make your own result easier to identify with the field, place, photo, and consistent naming steps above. The practical win is a searcher finding an accurate page about you and understanding that it is yours.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Start with one page that is clearly about you.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Publish your name, story, photo, links, and best work on a free GetPersonalBrand site. Then use your GPB address to connect the profiles you already have.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Publish your free personal site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
