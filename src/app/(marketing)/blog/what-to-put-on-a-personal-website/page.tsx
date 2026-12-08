import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Download, X } from "lucide-react"
import { worksheet, worksheetPath } from "./worksheet"

const articlePath = "/blog/what-to-put-on-a-personal-website"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "What to put on a personal website: a section-by-section checklist for a one-page site"
const description =
  "Five sections, top to bottom: hero, about, links, selected work, contact. What to write in each, how long it should be, one common mistake, and a worksheet to fill in before you open a builder."

export const metadata: Metadata = {
  title: { absolute: "What to Put on a Personal Website: A One-Page Checklist" },
  description,
  keywords: [
    "what to put on a personal website",
    "personal website checklist",
    "one page personal website",
    "personal website sections",
    "personal website worksheet",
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
    title: "What to Put on a Personal Website: A One-Page Checklist",
    description,
    images: ["/share-card.png"],
  },
}

const sections = [
  {
    id: "hero",
    name: "Hero",
    job: "Tell a visitor who you are and what you do in five seconds.",
    length: "Name, a 6–12 word headline and a 25–40 word intro. Optional photo.",
    write:
      "Your name, then a headline that names your role and who you do it for or what you make. Under it, two sentences: what you do, for whom, and one proof point such as a past employer, a number or a client type.",
    good: "Maya Chen. Product designer who makes B2B software easier to learn. I've spent six years designing onboarding for finance and HR tools, most recently at a 200-person payroll company.",
    weak: "Hi, I'm Maya! Passionate creative, lifelong learner and coffee lover. Welcome to my little corner of the internet.",
    mistake:
      "A headline made of adjectives. \"Passionate\", \"creative\" and \"driven\" describe nearly everyone, so a visitor still doesn't know what you do.",
  },
  {
    id: "about",
    name: "About",
    job: "Give a visitor a reason to trust you and a sense of what you're like to work with.",
    length: "100–200 words in two or three short paragraphs.",
    write:
      "Where you are now, how you got here (one or two turning points, not your whole history) and what you want next. Write in the first person. Keep one human detail if it helps people remember you.",
    good: "I moved into design from customer support, so I start every project by reading support tickets. At Payline I redesigned the first-week setup and cut \"how do I\" tickets by a third. I'm now looking for a senior role on a small product team.",
    weak: "I was born in Ohio. In high school I liked art. In college I studied psychology, then worked at a bank, then a café, then …",
    mistake:
      "Writing a full life story. If a sentence wouldn't help someone decide to hire, follow or contact you, cut it.",
  },
  {
    id: "links",
    name: "Links",
    job: "Send a visitor to the next place you want them to go.",
    length: "3–6 links. Labels of 2–5 words each.",
    write:
      "The places that back up your page: LinkedIn or a resume for job seekers, a booking page or case studies for freelancers, a newsletter, shop or channel for creators. Put the one that matters most first.",
    good: "\"Download my resume (PDF)\", \"Read my case studies\", \"LinkedIn\".",
    weak: "Twelve icons with no labels, including a gaming profile and an empty GitHub account.",
    mistake:
      "Linking every account you have. Each extra link takes attention from the one you want clicked, and a dead or off-topic profile does more harm than no link.",
  },
  {
    id: "selected-work",
    name: "Selected work",
    job: "Show proof that you can do what your headline says.",
    length: "3–6 items. A title and 20–40 words each, plus a link or image.",
    write:
      "Your best and most relevant pieces, best first. For each one: what it was, what you did, and what happened as a result. Pick the work that matches what you want to do next, not just what you did most.",
    good: "Payroll onboarding redesign. I led research and design for the setup flow used by 4,000 small businesses. Setup time fell from 3 days to 1 and support tickets dropped 30%.",
    weak: "Project 1. Here is a project I worked on. Click to see more.",
    mistake:
      "Including everything. Fifteen items make a visitor do the sorting, and your weakest piece pulls down the strongest.",
  },
  {
    id: "contact",
    name: "Contact",
    job: "Make it easy for the right person to take the next step.",
    length: "One line of 10–25 words and one main way to reach you.",
    write:
      "Say what you'd like to hear about, then give one clear way to do it: an email address, a booking link or a contact form. Two options are fine. Five are not.",
    good: "Hiring for a senior product designer, or want a second opinion on your onboarding? Email me at maya@example.com.",
    weak: "Feel free to reach out!",
    mistake:
      "Leaving contact out, or hiding it behind social links. A visitor who has to search for a way to reach you usually leaves.",
  },
]

const leaveOut = [
  {
    name: "Your home address and personal phone number",
    why: "A personal site is public and gets copied by scrapers. Give an email, a booking link or a contact form instead. If location matters for work, a city or region is enough.",
  },
  {
    name: "Every project you've ever done",
    why: "Choose three to six. A visitor judges you by the average, so a long list with weak items lowers it.",
  },
  {
    name: "Social profiles unrelated to your work",
    why: "A personal gaming account or private photos don't help a recruiter or client decide anything. Link the profiles you'd be happy for a client to read today.",
  },
  {
    name: "Your date of birth, salary history and full CV",
    why: "Link a resume if you're job hunting. Don't paste it into the page.",
  },
  {
    name: "Anything you won't keep up to date",
    why: "A blog link with one post from three years ago or an \"Available from March\" note in December makes the whole page look abandoned.",
  },
]

const readers = [
  {
    name: "Job seeker",
    goal: "Get a recruiter or hiring manager to open your resume or message you.",
    changes: [
      "Hero: name the role you want, not just the one you have.",
      "Links: put your resume and LinkedIn first.",
      "Selected work: three projects that match the jobs you're applying for, with results.",
      "Contact: email, and say what kind of role you're open to.",
    ],
  },
  {
    name: "Freelancer",
    goal: "Get a potential client to book a call or send an enquiry.",
    changes: [
      "Hero: say who you work for and the result you deliver, such as \"Bookkeeping for UK restaurants\".",
      "About: add how you work: typical project length, process or what's included.",
      "Selected work: case studies with the client's result, and one short testimonial if you have it.",
      "Contact: a booking link first, email second.",
    ],
  },
  {
    name: "Creator",
    goal: "Turn a visitor from one platform into a subscriber, follower or customer.",
    changes: [
      "Hero: say what you make and how often, such as \"A weekly newsletter on home cooking\".",
      "Links: your newsletter, shop or main channel first. Then two or three other platforms at most.",
      "Selected work: your three most popular pieces, so new visitors start with your best.",
      "Contact: a short line for sponsors or collaborations, with an email.",
    ],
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

export default function WhatToPutOnAPersonalWebsitePage() {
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
            Most advice on this is written for sites with a home page, an about page, a blog and a portfolio. A personal site can be one page. Here is what goes on it, top to bottom, with a worksheet to fill in before you open any builder.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 8, 2026</span>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Five sections, in this order: hero, about, links, selected work, contact.
            </h2>
            <ol className="mt-5 list-decimal space-y-2 pl-6 text-base leading-7 text-white/75 marker:font-bold marker:text-[#d8ff8d]">
              {sections.map((section) => (
                <li key={section.id}>
                  <strong className="text-white">{section.name}:</strong> {section.job}
                </li>
              ))}
            </ol>
            <p className="mt-5 text-base leading-7 text-white/75">
              The whole page comes to roughly 300–500 words. Before you write any of it, decide who the page is for and the one thing you want that person to do. Every section should push toward that.
            </p>
          </div>
        </section>

        <ArticleSection id="sections" title="The five sections, top to bottom">
          <p>
            Visitors read from the top and many stop after the first screen, especially on a phone. So the order matters: the hero has to work on its own, and each section below it answers the next question a visitor is likely to have.
          </p>
          <div className="mt-8 space-y-6">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-8 rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7"
                aria-labelledby={`${section.id}-name`}
              >
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 id={`${section.id}-name`} className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">
                      {section.name}
                    </h3>
                    <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#55732f]">Job: {section.job}</p>
                  </div>
                </div>
                <dl className="mt-5 space-y-4 text-base leading-7 text-[#435d53]">
                  <div>
                    <dt className="font-bold text-[#173f35]">What to write</dt>
                    <dd>{section.write}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#173f35]">How long</dt>
                    <dd>{section.length}</dd>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-[#eef2e7] p-4">
                      <dt className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#55732f]">Good</dt>
                      <dd className="mt-1">{section.good}</dd>
                    </div>
                    <div className="rounded-2xl bg-[#f6f1ea] p-4">
                      <dt className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#8a5a3c]">Weak</dt>
                      <dd className="mt-1">{section.weak}</dd>
                    </div>
                  </div>
                  <div>
                    <dt className="font-bold text-[#173f35]">Common mistake</dt>
                    <dd>{section.mistake}</dd>
                  </div>
                </dl>
              </section>
            ))}
          </div>
        </ArticleSection>

        <ArticleSection id="leave-out" title="What to leave out">
          <p>
            A one-page site is short on purpose. These are the things people most often add that make it longer without making it better, or that put them at risk.
          </p>
          <ul className="space-y-4">
            {leaveOut.map((item) => (
              <li key={item.name} className="flex gap-3 text-base leading-7">
                <X className="mt-1.5 size-4 shrink-0 text-[#8a5a3c]" strokeWidth={2.5} aria-hidden="true" />
                <span>
                  <strong className="text-[#173f35]">{item.name}.</strong> {item.why}
                </span>
              </li>
            ))}
          </ul>
        </ArticleSection>

        <ArticleSection id="variations" title="Variations: job seeker, freelancer, creator">
          <p>
            The five sections stay the same. What changes is the goal of the page, and so what goes first in each section.
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {readers.map((reader) => (
              <section key={reader.name} className="rounded-3xl border border-[#173f35]/10 bg-white p-6" aria-labelledby={`reader-${reader.name}`}>
                <h3 id={`reader-${reader.name}`} className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">
                  {reader.name}
                </h3>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#55732f]">Goal: {reader.goal}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#435d53] marker:text-[#6b8f3d]">
                  {reader.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </ArticleSection>

        <ArticleSection id="worksheet" title="The worksheet: fill it in before you open a builder">
          <p>
            Writing in a builder pulls you into fonts and colours before you know what you want to say. Fill this in first, in a notes app or on paper. Select the text below and copy it, or download it as a text file.
          </p>
          <a
            href={worksheetPath}
            download
            className="inline-flex items-center gap-2 rounded-full bg-[#173f35] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            <Download className="size-4" aria-hidden="true" />
            Download the worksheet (.txt)
          </a>
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-2xl border border-[#173f35]/10 bg-white px-5 py-4 font-mono text-sm leading-6 text-[#173f35]">
            {worksheet}
          </pre>
        </ArticleSection>

        <ArticleSection id="next" title="From worksheet to published page">
          <p>
            When the worksheet is done, the writing is done. The free Modern template on GetPersonalBrand has the same five blocks: hero, about, links, portfolio (for selected work) and contact. Drag them into the order above and paste each answer into its block. The contact block takes an email address, an optional booking link and an optional contact form, so you don&apos;t have to publish your address to be reachable.
          </p>
          <p>
            Then open the page on your phone and read it as a stranger would. If the hero alone doesn&apos;t tell you who this is and what they do, rewrite the headline before you share the link.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Paste your worksheet into a free template.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Create an account, pick the Modern template and fill in its five blocks with what you wrote above. Your page can be live in about ten minutes.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
            >
              Start your free one-page site
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
