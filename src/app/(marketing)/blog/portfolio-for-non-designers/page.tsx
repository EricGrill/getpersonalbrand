import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/portfolio-for-non-designers"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "A portfolio when your work isn't visual: PMs, writers, engineers, analysts"
const description =
  "Build a portfolio for non designers with one case-study formula: problem, your role, what you did, and what changed. Includes examples for PMs, writers, engineers, and analysts."

export const metadata: Metadata = {
  title: { absolute: "Portfolio for Non Designers: Case Studies for PMs, Writers, Engineers, Analysts" },
  description,
  keywords: [
    "portfolio for non designers",
    "non designer portfolio",
    "product manager portfolio",
    "writer portfolio",
    "engineer portfolio",
    "analyst portfolio",
    "case study portfolio",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title,
    description,
    publishedTime: "2026-12-20T00:00:00.000Z",
    modifiedTime: "2026-12-20T00:00:00.000Z",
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
    title: "Portfolio for Non Designers: Case Studies for PMs, Writers, Engineers, Analysts",
    description,
    images: ["/share-card.png"],
  },
}

const caseStudyQuestions = [
  {
    question: "What problem were you solving?",
    text: "Name the situation before you name the deliverable. A reviewer needs to know who was stuck, what was failing, and why the work mattered. One or two sentences is enough.",
  },
  {
    question: "What was your role?",
    text: "Say what you owned and what you did not. Team work is normal. Claiming the whole outcome is not. Write the decisions, drafts, analysis, or code that were yours.",
  },
  {
    question: "What did you actually do?",
    text: "Describe the work in concrete steps: the research, the draft, the experiment, the query, the pull request. Skip tool lists that do not change the story.",
  },
  {
    question: "What changed?",
    text: "Report the result you can support: a metric, a shipped decision, a published page, a shorter cycle, a clearer process. If you cannot share the number, say what improved and why the exact figure is private.",
  },
  {
    question: "What can a reviewer inspect?",
    text: "Give them one artifact: a before-and-after metric, a short document excerpt, a diagram, or a repository screenshot. The artifact supports the story. It does not replace it.",
  },
]

const roleExamples = [
  {
    role: "Product manager",
    title: "Cut failed first-week setups",
    problem: "New customers reached the empty dashboard and left before they created a first project.",
    roleText: "Owned discovery and the launch checklist. Engineering owned implementation. Support owned the help-center rewrite.",
    did: "Interviewed 8 churned trials, mapped the drop-off, and shipped a three-step first-run checklist with a sample project.",
    changed: "First-week project creation rose from 31% to 46% in the six weeks after launch. Source: product analytics, checked for this example only.",
    inspect: "A before-and-after funnel screenshot with dates, plus the checklist copy.",
    card: "Problem: trials stalled on an empty dashboard. Role: I owned discovery and the first-run checklist. Did: 8 interviews, a drop-off map, and a three-step setup. Changed: first-week project creation rose from 31% to 46%. Inspect: dated funnel screenshot.",
  },
  {
    role: "Writer",
    title: "Rewrite the billing help article",
    problem: "Support kept getting the same invoice-download question because the help article buried the steps under policy text.",
    roleText: "Owned the rewrite and the information order. Support supplied ticket themes. Legal reviewed the policy sentences.",
    did: "Pulled 40 tickets, moved the download steps to the top, and added a short 'if this fails' path.",
    changed: "The article became the first reply support pasted. Ticket volume on that question fell over the next month. Exact counts stay internal.",
    inspect: "A short before-and-after excerpt of the opening steps, with the old policy lead-in removed.",
    card: "Problem: readers could not find invoice download steps. Role: I owned the rewrite. Did: used 40 tickets to reorder the article. Changed: support used it as the first reply; exact ticket counts stay internal. Inspect: before-and-after excerpt.",
  },
  {
    role: "Engineer",
    title: "Make password reset links expire safely",
    problem: "Reset links stayed valid after use, so a forwarded email could reopen the flow.",
    roleText: "Owned the token invalidation change and the tests. A teammate reviewed the auth path.",
    did: "Stored a used-at timestamp, rejected reused tokens, and added a regression test for the second click.",
    changed: "Reused reset links now fail closed. The public proof is the merged change and the test name, not a production log dump.",
    inspect: "A repository screenshot of the test and a two-sentence note on the failure mode.",
    card: "Problem: used reset links still worked. Role: I owned invalidation and tests. Did: marked tokens used and added a reuse test. Changed: a second click now fails closed. Inspect: repo screenshot of the test.",
  },
  {
    role: "Analyst",
    title: "Find the weekly report nobody trusted",
    problem: "Leadership ignored the Monday revenue report because refunds and trials were mixed into one total.",
    roleText: "Owned the metric definition and the revised query. Finance confirmed the refund rule.",
    did: "Split paid revenue, refunds, and trials, documented the definition, and rebuilt the weekly table.",
    changed: "The Monday review started from one agreed total. Time to answer 'what was revenue?' dropped from a meeting debate to a shared note.",
    inspect: "A simple diagram of the old mixed total versus the three-line definition, plus a redacted table header.",
    card: "Problem: the weekly total mixed refunds and trials. Role: I owned the definition and query. Did: split the metric and documented the rule. Changed: Monday review used one agreed total. Inspect: before-and-after metric diagram.",
  },
]

const imageOptions = [
  {
    title: "A before-and-after metric",
    text: "Use this when the work changed a number you can date and source. Put the old value, the new value, the period, and the source in the image or in the card text. Do not round a figure up to make it look cleaner.",
  },
  {
    title: "A document excerpt",
    text: "Use this for writing, research, and policy work. Crop to the paragraph that shows the decision or the clearer structure. Remove names, customer data, and unpublished details before you upload.",
  },
  {
    title: "A diagram",
    text: "Use this when the work was a flow, a funnel, a system, or a metric definition. A simple labeled sketch is enough. The diagram should answer one question, not decorate the card.",
  },
  {
    title: "A repository screenshot",
    text: "Use this for engineering work that is public or already cleared to share. Show the change, the test, or the README section. Do not screenshot secrets, private URLs, or internal hostnames.",
  },
]

const confidentialRules = [
  "Say under NDA in the card title or the first line of the description so the limit is obvious.",
  "Replace the company and product with a category, such as a B2B billing team or a consumer mobile app.",
  "Keep the problem, your role, the work, and the kind of change. Those are the parts a reviewer needs.",
  "Share a range, a direction, or a process result when the exact number is confidential.",
  "Do not upload internal screenshots, customer names, unreleased roadmaps, or private repository links.",
  "If you cannot keep the project substantive after redacting it, leave it out and use a public or clearly labeled sample project instead.",
]

const publishChecklist = [
  "The page has three to five Portfolio projects, not a dump of every past task.",
  "Each card answers the five questions in a short paragraph a reviewer can scan.",
  "Each card has a useful image: a metric, excerpt, diagram, or repository screenshot.",
  "Confidential work is marked under NDA and still explains the problem, role, work, and change.",
  "Every public link opens in a logged-out browser, and private details are gone from screenshots.",
  "The Contact block gives a working way to reply after someone reads the case studies.",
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

export default function PortfolioForNonDesignersPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: "2026-12-20",
    dateModified: "2026-12-20",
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
            Proof of work, not a gallery
          </p>
          <h1 className="mt-5 max-w-4xl text-[42px] font-extrabold leading-[1.04] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            If you do not have designs to show, you still have work to show. Use one short case-study card for every role: problem, your role, what you did, and what changed.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#6b7e74]">
            <span>By GetPersonalBrand</span>
            <span aria-hidden="true">·</span>
            <time dateTime="2026-12-20">December 20, 2026</time>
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
              A portfolio for non designers is a small set of case studies, not a mood board.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
              Product managers, writers, engineers, and analysts can use the same card: problem, your role, what you did, what changed, and one artifact a reviewer can inspect. Three to five projects are enough for a one-page site.
            </p>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
              Build a free GetPersonalBrand site and put those cards in the Portfolio block. Use the image field for a metric, excerpt, diagram, or repository screenshot.
            </p>
          </div>
        </section>

        <ArticleSection id="why-templates-fail" title="Why an image-heavy template fails non-visual work">
          <p>
            Many portfolio templates assume the work is a picture. They give you a large thumbnail, a short caption, and a grid of pretty tiles. That layout works when the artifact is the design. It fails when the artifact is a decision, a draft, a query, or a shipped change.
          </p>
          <p>
            A hiring manager or client cannot evaluate a product manager from a stock photo of a whiteboard. They cannot evaluate a writer from a cropped laptop mockup. They cannot evaluate an analyst from a decorative chart with no definition. The image-heavy template hides the only thing they came to judge: how you think and what changed because of your work.
          </p>
          <p>
            Show the work instead. Lead with the problem. Name your role. Describe what you did. Report what changed. Then add one inspectable artifact. The picture supports the case study. It is not the case study.
          </p>
          <p>
            GetPersonalBrand Portfolio cards still include an image area. If you leave it empty, visitors see a placeholder icon. Fill that slot with evidence, and put the case study in the title and description.
          </p>
        </ArticleSection>

        <ArticleSection id="five-question-card" title="Use one 5-question case-study card">
          <p>
            Keep every project on the same card so a reviewer can compare roles without learning a new format. Write the answers in plain language. A one-page site needs a short card, not a ten-page appendix.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {caseStudyQuestions.map((item, index) => (
              <li key={item.question} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{item.question}</h3>
                </div>
                <p className="mt-4 text-base leading-7 text-[#435d53]">{item.text}</p>
              </li>
            ))}
          </ol>
          <p>
            The first four questions are the formula: problem, your role, what you did, what changed. The fifth question is the image or link that lets someone check the claim.
          </p>
        </ArticleSection>

        <ArticleSection id="role-examples" title="One worked example each for PM, writer, engineer, and analyst">
          <p>
            These examples are fictional. They show length and structure only. Replace every detail with your own project, and do not copy the sample numbers onto your site.
          </p>
          <div className="mt-8 space-y-5">
            {roleExamples.map((example) => (
              <section key={example.role} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#6b8f3d]">{example.role}</p>
                <h3 className="mt-2 text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{example.title}</h3>
                <dl className="mt-5 space-y-3 border-t border-[#173f35]/10 pt-5 text-base leading-7 text-[#435d53]">
                  <div>
                    <dt className="font-extrabold text-[#173f35]">Problem</dt>
                    <dd>{example.problem}</dd>
                  </div>
                  <div>
                    <dt className="font-extrabold text-[#173f35]">Your role</dt>
                    <dd>{example.roleText}</dd>
                  </div>
                  <div>
                    <dt className="font-extrabold text-[#173f35]">What you did</dt>
                    <dd>{example.did}</dd>
                  </div>
                  <div>
                    <dt className="font-extrabold text-[#173f35]">What changed</dt>
                    <dd>{example.changed}</dd>
                  </div>
                  <div>
                    <dt className="font-extrabold text-[#173f35]">What to inspect</dt>
                    <dd>{example.inspect}</dd>
                  </div>
                </dl>
                <div className="mt-5 rounded-2xl bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
                  <strong className="font-extrabold text-[#173f35]">One-page card:</strong> {example.card}
                </div>
              </section>
            ))}
          </div>
        </ArticleSection>

        <ArticleSection id="what-to-use-as-the-image" title="What to use as the image">
          <p>
            The image is the proof, not the decoration. Pick the artifact that matches the work. If you have a public URL, add it as the project link so a reviewer can open the live page, document, or repository.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {imageOptions.map((option) => (
              <section key={option.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
                <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">{option.title}</h3>
                <p className="mt-3 text-base leading-7">{option.text}</p>
              </section>
            ))}
          </div>
          <p>
            On GetPersonalBrand, upload that artifact as the Portfolio project image. Keep the case-study answers in the description. The description can hold a full card; still write it short enough to scan on a phone.
          </p>
        </ArticleSection>

        <ArticleSection id="confidential-work" title="Show confidential work without breaking the NDA">
          <p>
            Confidential work can still be a real case study. Anonymize the names, keep the substance, and say under NDA. A vague line such as &ldquo;worked on a confidential project&rdquo; wastes the slot. A redacted card can still show judgment.
          </p>
          <ul className="mt-2 space-y-3 rounded-3xl bg-[#eef2e7] p-6 sm:p-8">
            {confidentialRules.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-3xl bg-[#173f35] p-6 text-white sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#d8ff8d]">Fictional under-NDA card</p>
            <p className="mt-4 text-base leading-7 text-white/80">
              Under NDA. Problem: a B2B billing team could not tell failed payments from cancelled plans. Role: I owned the metric definition. Did: split the two states and documented the rule with finance. Changed: weekly reviews used one agreed failure count. Inspect: a redacted diagram of the old mixed total versus the new definition. No customer names, screenshots, or exact revenue figures.
            </p>
          </div>
        </ArticleSection>

        <ArticleSection id="three-to-five-projects" title="Show three to five projects, not twenty">
          <p>
            A long grid looks busy and still leaves the reviewer unsure which work represents you. Choose three to five projects that match the role you want next. Drop weaker items even if you finished them.
          </p>
          <p>
            GetPersonalBrand currently allows up to 24 Portfolio projects. That is a product limit, not a recommendation. A one-page site is stronger with a short set of complete cards than with twenty thin captions.
          </p>
          <p>
            Order the projects by relevance, not by date. Put the closest match to the target role first. If you are changing careers, include one project that proves the new skill and one that shows transferable judgment.
          </p>
        </ArticleSection>

        <ArticleSection id="build-the-page" title="Build the cards on a free one-page site">
          <p>
            Start a{" "}
            <Link href="/register" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              free GetPersonalBrand site
            </Link>
            . Add a Hero with your name and the role you want. Add an About block with a short bio. Then add a Portfolio block and create one project per case study.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Title the project with the outcome, such as Cut failed first-week setups.</li>
            <li>Paste the five answers into the description, kept short enough for a one-page scan.</li>
            <li>Upload the metric, excerpt, diagram, or repository screenshot as the project image.</li>
            <li>Add a public URL only when the artifact is safe to share.</li>
            <li>Finish with Contact so a reviewer can reply after reading the cards.</li>
          </ol>
          <p>
            GetPersonalBrand does not currently have a separate case-study block. The Portfolio block is the case-study card: title, description, optional image, and optional link.
          </p>
        </ArticleSection>

        <ArticleSection id="publish-checklist" title="Check the page before you send the link">
          <ul className="mt-2 space-y-3 rounded-3xl bg-[#eef2e7] p-6 sm:p-8">
            {publishChecklist.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263]">Your work needs a page, not a gallery</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">
            Build a free site and add Portfolio case-study cards.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Create a free GetPersonalBrand site, add three to five Portfolio projects, and use each card for one problem, role, action, and result.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Build your free portfolio site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
