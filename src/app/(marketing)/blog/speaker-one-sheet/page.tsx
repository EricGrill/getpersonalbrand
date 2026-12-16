import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/speaker-one-sheet"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Speaker page vs. speaker one sheet: build the page organizers check"
const description =
  "What goes on a speaker one sheet or speaker page? Build a free page with your bio, talk topics, recordings, and booking details, then make a PDF only when you need one."

export const metadata: Metadata = {
  title: { absolute: "Speaker Page vs. Speaker One Sheet: What to Include" },
  description,
  keywords: [
    "speaker one sheet",
    "speaker page",
    "speaker one-sheet",
    "what to put on a speaker page",
    "podcast guest one sheet",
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
    title: "Speaker Page vs. Speaker One Sheet: What to Include",
    description,
    images: ["/share-card.png"],
  },
}

const firstChecks = [
  {
    title: "Who are you?",
    text: "Your name, current headshot, and a specific description of your expertise should be visible without scrolling. A useful title sounds like you, not like an award you invented for yourself.",
  },
  {
    title: "What can you speak about?",
    text: "Offer two or three clear topics. An organizer should be able to repeat each topic back to a programming team after reading its title and one short paragraph.",
  },
  {
    title: "Who is each talk for?",
    text: "Name the audience, experience level, and situation. A talk for new engineering managers is easier to place than a talk described as inspiring insights for everyone.",
  },
  {
    title: "Can you hold a room or a conversation?",
    text: "Link to a recording, panel, podcast appearance, meetup talk, or short sample video. Recent and relevant matters more than a long list of logos with no evidence behind it.",
  },
  {
    title: "How does someone book you?",
    text: "Put a booking form or email in a predictable Contact section. Ask for the event date, format, location, audience, and what the organizer needs next.",
  },
]

const pageBlocks = [
  {
    title: "Hero: headshot, name, and useful title",
    tasks: [
      "Use a recent, well-lit headshot with a simple background. Make sure the crop still works on a phone.",
      "Write a grounded title such as Frontend engineer and accessibility advocate or Community gardener and urban composting teacher.",
      "Add one sentence connecting your experience to the rooms you want to enter, for example: I give practical talks that help new developers make their first open source contribution.",
    ],
  },
  {
    title: "About: a short third-person bio",
    tasks: [
      "Write 50 to 100 words that an organizer can paste into an event page or podcast show notes without rewriting first-person sentences.",
      "Lead with your current role and relevant experience. Add one credible proof point, then end with a small human detail if it suits your audience.",
      "Do not manufacture credentials. A project you built, a community you run, or a problem you work on every day can establish relevance without a keynote history.",
    ],
  },
  {
    title: "Portfolio: talks and recordings",
    tasks: [
      "Create an item for each selected appearance with the talk title, event or show, date, audience, and a direct recording link when one exists.",
      "Choose two or three strong, relevant examples instead of archiving every presentation. Label the format so the visitor knows whether to expect a video, audio episode, slide deck, or recap.",
      "If you have never spoken publicly, link a meetup lightning talk, panel, internal presentation you are allowed to share, or a three-minute sample recorded for this purpose. Label it honestly as a sample.",
    ],
  },
  {
    title: "Contact: a booking form with context",
    tasks: [
      "Title the section Booking inquiries rather than making an organizer interpret a generic Hello form.",
      "Add an About block immediately above Contact and use it to ask for the event date, time zone, location or remote format, expected audience, session length, and budget or honorarium details.",
      "Show the contact form and a booking email if you use both. A calendar link can help after the initial fit is clear, but it should not force someone to book a call before sending basic details.",
    ],
  },
]

const topicExamples = [
  {
    title: "Your first open source contribution, without the guesswork",
    audience: "New developers and computer science students who have used Git but have not contributed to a public project.",
    takeaways: ["Find an issue that matches their current skills", "Set up a project and ask useful questions", "Open a pull request a maintainer can review"],
  },
  {
    title: "A 20-minute accessibility check for small product teams",
    audience: "Designers and developers who need a practical starting point and do not have a dedicated accessibility specialist.",
    takeaways: ["Check keyboard navigation and visible focus", "Spot common contrast and form-label problems", "Turn findings into a prioritized fix list"],
  },
  {
    title: "What I learned organizing my first neighborhood cleanup",
    audience: "Community volunteers who want a realistic plan for a small local event.",
    takeaways: ["Choose a manageable location and date", "Recruit helpers without a large existing audience", "Prepare supplies, permissions, and a weather backup"],
  },
]

const launchChecks = [
  "Your name, title, headshot, and best topic are visible near the top on a phone.",
  "Your bio is in third person and can be copied without edits.",
  "Every topic names its audience and gives concrete takeaways.",
  "Every recording and event link opens in a logged-out browser.",
  "Your booking form works and your fallback email is current.",
  "Your podcast logistics are accurate, with no private contact details exposed.",
  "If a PDF exists, its topics, bio, links, and version date match the page.",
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

export default function SpeakerOneSheetPage() {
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
            GetPersonalBrand home
          </Link>
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            A practical speaker page checklist for meetups, panels, community events, and podcasts, especially if you do not make a living as a professional speaker.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <time dateTime="2026-12-16">Published December 16, 2026</time>
            <span>9 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Start with one public speaker page. Add a PDF one-sheet only when the application or organizer needs a file.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              Your page should answer five questions quickly: who you are, what you talk about, who each talk serves, what you are like as a speaker, and how to contact you. Use a current headshot, a short third-person bio, two or three topic blurbs, selected recordings, and a booking form.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              A speaker one-sheet is a condensed PDF snapshot of that information. It is useful for upload forms, email attachments, and print. It should not become a second biography that slowly drifts out of date.
            </p>
          </div>
        </section>

        <ArticleSection id="page-vs-pdf" title="Speaker page or speaker one-sheet?">
          <p>
            Both formats help someone evaluate you. The difference is how they are delivered and maintained. For a first-time or occasional speaker, a stable page URL is usually the simplest starting point because you can improve it after every event without sending replacement files.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm leading-6">
              <caption className="px-5 py-4 text-left text-base font-extrabold text-[#173f35]">Choose the format that fits the organizer&apos;s workflow</caption>
              <thead className="bg-[#eef2e7] text-[#173f35]">
                <tr>
                  <th scope="col" className="px-5 py-3 font-extrabold">Situation</th>
                  <th scope="col" className="px-5 py-3 font-extrabold">Best choice</th>
                  <th scope="col" className="px-5 py-3 font-extrabold">Why</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#173f35]/10 text-[#435d53]">
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">A meetup organizer asks for details</th>
                  <td className="px-5 py-4">Speaker page</td>
                  <td className="px-5 py-4">One link carries your current bio, topics, proof, and contact details.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">A host wants to review a recording</th>
                  <td className="px-5 py-4">Speaker page</td>
                  <td className="px-5 py-4">Direct links let them choose a talk, panel, or podcast appearance.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">A conference form requires an attachment</th>
                  <td className="px-5 py-4">PDF one-sheet</td>
                  <td className="px-5 py-4">A single file satisfies the upload requirement and can be forwarded internally.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">A printed media kit is requested</th>
                  <td className="px-5 py-4">PDF one-sheet</td>
                  <td className="px-5 py-4">A controlled one-page layout works on paper. Include the page URL for current details.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Do not make visitors download a PDF just to learn whether you are relevant. When you send a one-sheet, include the public page link too, so the recipient can reach current recordings and booking details later.
          </p>
        </ArticleSection>

        <ArticleSection id="first-ten-seconds" title="What organizers need in the first 10 seconds">
          <p>
            An organizer is usually trying to reduce uncertainty, not read your entire career history. Put the most useful answers first and make the supporting details easy to scan.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {firstChecks.map((item, index) => (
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
            A polished design cannot compensate for vague topics or hidden contact details. Before adding more sections, ask someone unfamiliar with your work to open the page and describe what you could speak about after ten seconds.
          </p>
        </ArticleSection>

        <ArticleSection id="page-layout" title="Build the speaker page, block by block">
          <p>
            You can build this as one page on GetPersonalBrand with the existing Hero, About, Portfolio, and Contact blocks. Add a Links block when you want a clearly labeled PDF download or a separate list of media appearances.
          </p>
          <div className="mt-8 space-y-5">
            {pageBlocks.map((block) => (
              <section key={block.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{block.title}</h3>
                <ul className="mt-5 space-y-3 border-t border-[#173f35]/10 pt-5">
                  {block.tasks.map((task) => (
                    <li key={task} className="flex gap-3 text-base leading-7 text-[#435d53]">
                      <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <aside className="rounded-2xl border border-[#173f35]/10 bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
            <strong className="font-extrabold text-[#173f35]">A note about recordings:</strong> GetPersonalBrand does not currently embed audio or video players in a Portfolio block. Add a direct link to the recording on its existing host and label the format clearly, for example Watch the 18-minute meetup talk or Listen to the podcast episode.
          </aside>
        </ArticleSection>

        <ArticleSection id="topic-blurbs" title="Write two or three topic blurbs an organizer can use">
          <p>
            A topic is not just a title. Give each one a short description, a named audience, and three takeaways. This makes it easier to judge fit and gives the organizer language for an agenda or episode pitch.
          </p>
          <p>
            Use this formula: <strong className="font-extrabold text-[#173f35]">I help [specific audience] achieve [practical outcome] through [your approach or experience].</strong> Then list what attendees or listeners will be able to do afterward. Keep each complete blurb around 75 to 125 words.
          </p>
          <div className="mt-8 space-y-5">
            {topicExamples.map((topic) => (
              <section key={topic.title} className="rounded-3xl bg-[#eef2e7] p-6 sm:p-7">
                <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{topic.title}</h3>
                <p className="mt-4 text-base leading-7 text-[#435d53]"><strong className="font-extrabold text-[#173f35]">Audience:</strong> {topic.audience}</p>
                <p className="mt-3 text-base font-extrabold leading-7 text-[#173f35]">Takeaways:</p>
                <ul className="mt-2 list-disc space-y-2 pl-6 text-base leading-7 text-[#435d53] marker:text-[#55732f]">
                  {topic.takeaways.map((takeaway) => <li key={takeaway}>{takeaway}</li>)}
                </ul>
              </section>
            ))}
          </div>
          <p>
            These are examples of specificity, not topics to copy. Draw from work, volunteering, research, or lived experience you can discuss with confidence. If a topic is an introduction, say so. If it is a story about your own project, do not present it as universal research.
          </p>
        </ArticleSection>

        <ArticleSection id="pdf-one-sheet" title="When you still need a PDF one-sheet">
          <p>
            Make a PDF when an application requires an upload, a programming committee circulates attachments, or someone specifically requests a printable document. Keep it to one page and treat it as a summary of the public page, not a storage place for everything you have ever done.
          </p>
          <ul className="list-disc space-y-3 pl-6 marker:text-[#55732f]">
            <li>Include your name, headshot, short bio, two or three topics, one or two proof points, booking contact, and public page URL.</li>
            <li>Preserve clickable links in the exported PDF. Add descriptive text such as Watch a sample talk rather than displaying long raw URLs.</li>
            <li>Keep the type readable and leave enough white space for a printed page. Remove weaker items instead of shrinking everything to fit.</li>
            <li>Use a clear filename such as YourName-Speaker-One-Sheet-2026-12.pdf. A dated version helps you avoid attaching an old file.</li>
          </ul>
          <h3 className="pt-4 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">How to keep the PDF and page in sync</h3>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Make the web page your source of truth. Update its bio, topics, recordings, and contact details first.</li>
            <li>Export a new PDF from the same current content after any meaningful change. GetPersonalBrand hosts the page; use your document or design tool to create the PDF.</li>
            <li>Put a visible last-updated date in the PDF and replace the old downloadable file. Avoid leaving several versions in public folders.</li>
            <li>Before sending it, compare both versions side by side and test every link in the exported file. Print one copy if print is the intended use.</li>
          </ol>
          <p>
            If you publish a Download speaker one-sheet link, point it to a stable public file that you can replace. Check the page and download without signing in. Never let the PDF promise a topic, availability, or fee that the page contradicts.
          </p>
        </ArticleSection>

        <ArticleSection id="podcast-guests" title="For podcast guests, add recording logistics">
          <p>
            A podcast host needs the same bio, topics, and proof as an event organizer. They also need to know whether you can record clearly and on schedule. Keep one speaker page and add an About block titled Podcast guest information instead of creating a separate site.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Conversation fit</h3>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-base leading-7 text-[#435d53] marker:text-[#55732f]">
                <li>Two or three episode angles, each with the intended audience and useful takeaways.</li>
                <li>A previous interview or a short audio sample that shows how you explain a subject.</li>
                <li>A short introduction the host can read, plus any pronunciation note for your name.</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Recording basics</h3>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-base leading-7 text-[#435d53] marker:text-[#55732f]">
                <li>Your time zone, general availability, and whether you can record remotely, in person, or both.</li>
                <li>Your microphone, camera, internet connection, and quiet recording setup, described accurately.</li>
                <li>A reliable booking contact and any accessibility or scheduling needs the host should know.</li>
              </ul>
            </div>
          </div>
          <p>
            Share private phone numbers, home addresses, and detailed calendar access only through the host&apos;s booking process, not on the public page. After the episode airs, add it to your Portfolio block so the next host can hear the result.
          </p>
        </ArticleSection>

        <ArticleSection id="launch-checklist" title="Your speaker page launch checklist">
          <p>
            Publish the smallest complete version now. One accurate topic and one honest sample are more useful than a page that stays private while you wait for a conference keynote.
          </p>
          <ul className="mt-6 space-y-3 rounded-3xl bg-[#eef2e7] p-6 sm:p-8">
            {launchChecks.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            Send yourself a test inquiry, open every recording, and review the page on a phone in a logged-out browser. Then share one stable link when you pitch a meetup, volunteer for a panel, or contact a podcast host.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Give organizers one link that answers their questions.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Create a free speaker page with your headshot, bio, topics, recordings, and booking details on GetPersonalBrand.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Create your free speaker page
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
