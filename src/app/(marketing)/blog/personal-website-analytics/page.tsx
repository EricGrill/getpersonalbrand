import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/personal-website-analytics"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Personal website analytics: the 4 numbers worth checking and what to change when they move"
const description =
  "A one-person site doesn't need 20 KPIs. Check views, link clicks, referrers and devices, learn what a change usually means, and make one edit based on it."

export const metadata: Metadata = {
  title: { absolute: "Personal Website Analytics: The 4 Numbers Worth Checking" },
  description,
  keywords: [
    "personal website analytics",
    "personal website stats",
    "link clicks",
    "website referrers",
    "utm parameters for personal website",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title,
    description,
    publishedTime: "2026-12-08T00:00:00.000Z",
    modifiedTime: "2026-12-08T00:00:00.000Z",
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
    title: "Personal Website Analytics: The 4 Numbers Worth Checking",
    description,
    images: ["/share-card.png"],
  },
}

const numbers = [
  {
    name: "Views",
    question: "Is anyone arriving?",
    text: "Page views count every time your site loads. Unique visitors count people, once per day, so one person who comes back tomorrow counts twice. A view only tells you someone arrived, not what they thought.",
    moves: [
      {
        signal: "A spike on one day",
        meaning: "Usually one share: a post, a newsletter mention, a link in a talk or a job application.",
        edit: "Find the matching referrer. Make sure the top of your page makes sense to that audience.",
      },
      {
        signal: "A slow drop over weeks",
        meaning: "You stopped sharing the link, or the place that linked to you moved it out of sight.",
        edit: "Put your site address back in the bio, email signature or profile you use most.",
      },
      {
        signal: "Flat at zero",
        meaning: "The site isn't published, or nobody has the address yet.",
        edit: "Publish, then share the address in one place today.",
      },
    ],
  },
  {
    name: "Link clicks",
    question: "Did they do anything?",
    text: "Each click on a link on your site counts once, and the dashboard lists your links by clicks. On a one-person site this is the closest thing you have to a result: someone opened your portfolio, booked a call or read your article.",
    moves: [
      {
        signal: "Views go up but clicks don't",
        meaning: "People arrive and leave. The links are hard to find, or none of them is what that audience wanted.",
        edit: "Move your most important link to the top and give it a label that says what happens next.",
      },
      {
        signal: "One link gets most of the clicks",
        meaning: "Visitors have told you what they came for.",
        edit: "Put that link first, even if it isn't the one you'd have chosen.",
      },
      {
        signal: "A link has had no clicks for 90 days",
        meaning: "Nobody needs it, and it pushes the useful links down the page.",
        edit: "Remove it, or merge it into a link people do click.",
      },
    ],
  },
  {
    name: "Referrers",
    question: "Where did they come from?",
    text: "A referrer is the site a visitor was on before they opened yours, such as linkedin.com or a blog that mentioned you. Visits that arrive without one are grouped as Direct.",
    moves: [
      {
        signal: "A new site appears in the list",
        meaning: "Someone linked to you, or you shared the link somewhere new and it worked.",
        edit: "Thank them or reply there, and keep your profile on that site current.",
      },
      {
        signal: "Direct is the biggest source",
        meaning: "People typed your address or opened it from an app, email or messaging chat that doesn't pass on where they came from.",
        edit: "This is normal. Read the section below on telling sources apart.",
      },
      {
        signal: "A profile you update often sends nobody",
        meaning: "Your site link there is missing, broken or hidden.",
        edit: "Check the link is in the main website or bio field and opens your site.",
      },
    ],
  },
  {
    name: "Devices",
    question: "What are they reading on?",
    text: "Each view is labelled desktop, mobile or tablet. Most links shared on social apps are opened on a phone, so your site might be read mainly on a small screen even if you only ever edit it on a laptop.",
    moves: [
      {
        signal: "Most visitors use a phone",
        meaning: "Your first screen on a phone is what most people judge you on.",
        edit: "Open your site on your own phone and fix what you see there first.",
      },
      {
        signal: "Mostly desktop",
        meaning: "Often recruiters, clients or colleagues who open your link from work email or a resume.",
        edit: "Make sure your resume, portfolio or contact link is visible without scrolling.",
      },
      {
        signal: "The mix changes suddenly",
        meaning: "A new source started sending people, usually a social app (phones) or email (desktops).",
        edit: "Check the referrers for the same days to see which source it was.",
      },
    ],
  },
]

const phoneChecks = [
  "Your name and what you do are visible without scrolling.",
  "Your most important link is on the first screen and big enough to tap with a thumb.",
  "Photos are not cropped in a way that cuts off your face.",
  "Long link labels are not wrapped onto three lines. Shorten them.",
  "Every link opens the right page. Tap each one.",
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

const inlineLink = "font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4"

export default function PersonalWebsiteAnalyticsPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: "2026-12-08",
    dateModified: "2026-12-08",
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
            Most analytics guides are written for businesses tracking conversion rates. A personal site needs four numbers. For each one, here is what a change usually means and one edit to try.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 8, 2026</span>
            <span>7 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Check views, link clicks, referrers and devices. Then make one change.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              Views tell you whether people arrive. Link clicks tell you what they do. Referrers tell you where they came from. Devices tell you what screen they see you on. Look at the last 30 days once a month, or a few days after you share your link somewhere new.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              Small sites have small numbers, and that is fine. Twenty visits from the right people matter more than a bounce rate. Look for big changes and clear patterns, not a difference of two or three.
            </p>
          </div>
        </section>

        <ArticleSection id="four-numbers" title="The four numbers and what each one tells you">
          <p>
            Each number answers one question. Below each one are the changes you are most likely to see, what they probably mean, and one edit to try. &quot;Probably&quot; matters: analytics show what happened, not why, so treat each meaning as a guess to check.
          </p>
          <div className="mt-8 space-y-6">
            {numbers.map((number, index) => (
              <section key={number.name} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7" aria-labelledby={`number-${index + 1}`}>
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 id={`number-${index + 1}`} className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">
                      {number.name}
                    </h3>
                    <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#55732f]">{number.question}</p>
                  </div>
                </div>
                <p className="mt-4 text-base leading-7 text-[#435d53]">{number.text}</p>
                <ul className="mt-5 space-y-4 border-t border-[#173f35]/10 pt-5">
                  {number.moves.map((move) => (
                    <li key={move.signal} className="text-base leading-7 text-[#435d53]">
                      <p className="font-bold text-[#173f35]">{move.signal}</p>
                      <p>Probably: {move.meaning}</p>
                      <p className="flex gap-2">
                        <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                        <span>Try: {move.edit}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </ArticleSection>

        <ArticleSection id="referrers" title="Reading referrers: which links actually send people">
          <p>
            You probably have your site address in several places: a LinkedIn profile, a social bio, an email signature, a resume, a conference speaker page. The referrer list shows which of those places actually send visitors. Often it is one or two, and not the ones you expected.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Write down every place your link appears.</li>
            <li>Open the top referrers for the last 30 or 90 days and match each one to your list.</li>
            <li>For the places that send people, keep that profile current and the link easy to find.</li>
            <li>For the places that send nobody, check the link is still there and works. If it does and still sends nobody, stop spending time on that profile.</li>
          </ol>
          <p>
            Expect Direct to be large. Many apps, email programs and messaging chats open links without telling the site where the visitor came from. A visit from a link in a private message, a PDF resume or a QR code usually shows up as Direct. It is a real visit, just one without a label.
          </p>
        </ArticleSection>

        <ArticleSection id="link-clicks" title="Link clicks: most important first, unused ones out">
          <p>
            Visitors read from the top and stop early, especially on a phone. A link list of twelve items gives each one less attention than a list of five.
          </p>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">A 10-minute link cleanup</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-6 text-base leading-7 marker:font-bold marker:text-[#55732f]">
              <li>Set the date range to 90 days so a quiet month doesn&apos;t mislead you.</li>
              <li>Decide which single link matters most to you right now: hire me, book a call, read my work.</li>
              <li>Move it to the top. Rename it so the label says what happens, for example &quot;See my design portfolio&quot; instead of &quot;Portfolio&quot;.</li>
              <li>Remove links with no clicks in that period, unless you need them for a reason, such as a contact link people use to check you are real.</li>
              <li>Check again in 30 days and compare clicks on your top link.</li>
            </ol>
          </div>
          <p>
            Change one thing at a time. If you reorder, rename and remove links all at once, you won&apos;t know which change made the difference.
          </p>
        </ArticleSection>

        <ArticleSection id="devices" title="Devices: if most visitors use a phone, check it on a phone">
          <p>
            The editor shows your site on the screen you edit it on. If the device table says most visitors are on mobile, that is not the version they see. Open your public address on your own phone, not a resized browser window, and check these five things:
          </p>
          <ul className="space-y-3">
            {phoneChecks.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            If you find a problem, the fix is usually in your content: a shorter headline, a shorter link label, a different photo. Fix the first screen before anything else.
          </p>
        </ArticleSection>

        <ArticleSection id="utm" title="Tagging the links you share: UTM basics">
          <p>
            A UTM tag is a label added to the end of a link. It tells an analytics tool where the click came from. A tagged link looks like this:
          </p>
          <p className="overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white px-5 py-4 font-mono text-sm leading-6 text-[#173f35]">
            https://yourshop.com/?utm_source=personal-site&amp;utm_medium=referral&amp;utm_campaign=bio-link
          </p>
          <ul className="space-y-3">
            <li><strong className="text-[#173f35]">utm_source</strong>: where the link is, such as personal-site, newsletter or linkedin.</li>
            <li><strong className="text-[#173f35]">utm_medium</strong>: the kind of link, such as referral, email or social.</li>
            <li><strong className="text-[#173f35]">utm_campaign</strong>: optional. A name for one share, such as spring-talk or job-search.</li>
          </ul>
          <p>
            Use lowercase, use hyphens instead of spaces, and use the same names every time. &quot;LinkedIn&quot; and &quot;linkedin&quot; are counted as two sources.
          </p>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Where tags help, and where they don&apos;t</h3>
            <p className="mt-4 text-base leading-7">
              UTM tags are read by the analytics on the site the link points to. The GetPersonalBrand dashboard groups visits by the referring site, so tagging the link to your own GPB page won&apos;t add a separate row for each tag.
            </p>
            <p className="mt-4 text-base leading-7">
              Tags are most useful on the links that leave your GPB site, to your shop, newsletter, booking page or portfolio. Links on GPB sites open without telling the destination where the visitor came from, so without a tag, a visit from your personal site can show up there as direct traffic. Add <code className="font-mono text-sm">utm_source=personal-site</code> to those links and the other tool can count them.
            </p>
          </div>
          <p>
            To tell sources apart on your GPB dashboard, use referrers first. When several shares end up under Direct, share in one place at a time and watch the daily views chart: a jump the day after a newsletter goes out is a good sign that the newsletter sent it. The Google{" "}
            <a href="https://ga-dev-tools.google/campaign-url-builder/" target="_blank" rel="noreferrer" className={inlineLink}>
              Campaign URL Builder
            </a>{" "}
            builds tagged links for you if you would rather not type them.
          </p>
        </ArticleSection>

        <ArticleSection id="routine" title="A five-minute monthly routine">
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Open the analytics dashboard and choose the last 30 days.</li>
            <li>Views: up, down or flat compared with last month? Look for single-day spikes.</li>
            <li>Referrers: match the spikes to a source.</li>
            <li>Link clicks: is your most important link getting clicks? Is anything at zero?</li>
            <li>Devices: phone or desktop? Check the site on that kind of screen.</li>
            <li>Make one change and write down the date, so next month you can see whether it helped.</li>
          </ol>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Open your dashboard. Make one change.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Every GetPersonalBrand site comes with an analytics dashboard showing page views, link clicks, referrers and devices. Publish your site, share it once, and check what changed a week later.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
            >
              Publish your free personal site
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link href="/analytics" className="text-sm font-extrabold text-[#173f35] underline decoration-[#173f35]/30 underline-offset-4">
              Already have a site? Open your analytics
            </Link>
          </div>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-6 text-[#496238]">
            See what the dashboard tracks in the{" "}
            <Link href="/" className="font-semibold underline underline-offset-4">
              Know what resonates
            </Link>{" "}
            section of the GetPersonalBrand home page.
          </p>
        </div>
      </section>
    </main>
  )
}
