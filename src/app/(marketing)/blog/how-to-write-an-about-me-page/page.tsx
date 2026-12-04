import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/how-to-write-an-about-me-page"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "How to write an About Me for a one-page site"
const description =
  "Write a one-line, 50-word, and 150-word About Me with simple formulas and before-and-after examples for a designer, consultant, and student."

export const metadata: Metadata = {
  title: { absolute: "How to Write an About Me Page: 3 Lengths + Examples" },
  description,
  keywords: [
    "how to write an about me page",
    "about me examples",
    "short professional bio",
    "one-page website bio",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title,
    description,
    publishedTime: "2026-12-04T00:00:00.000Z",
    modifiedTime: "2026-12-04T00:00:00.000Z",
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
    title: "How to Write an About Me Page: 3 Lengths + Examples",
    description,
    images: ["/share-card.png"],
  },
}

const ingredients = [
  {
    number: "01",
    title: "Who you help",
    prompt: "Name the people you want to reach, not everyone who could possibly hire you.",
    example: "Independent shops, small nonprofits, or busy classmates are easier to picture than businesses or people.",
  },
  {
    number: "02",
    title: "What you do",
    prompt: "Use a plain verb and a concrete outcome. Replace passion and excellence claims with the work itself.",
    example: "Design online menus, plan donor campaigns, or build accessible study tools.",
  },
  {
    number: "03",
    title: "Proof",
    prompt: "Give the reader a reason to believe the sentence before it. A result, project, credential, or relevant experience can all qualify.",
    example: "A project outcome, two shipped apps, or direct experience doing the job is more useful than proven track record.",
  },
  {
    number: "04",
    title: "Something human",
    prompt: "Choose a detail that explains your perspective or makes you memorable. It does not need to be quirky.",
    example: "Working behind a coffee counter can explain why a designer notices small customer frustrations.",
  },
]

const lengths = [
  {
    title: "One line",
    target: "12 to 25 words",
    use: "Your hero, social bio, directory profile, or email signature",
    formula: "I help [audience] achieve [outcome] through [work]. [Proof or human detail].",
    note: "Prioritize who you help and what you do. Add proof or a human detail only if the line stays easy to scan.",
  },
  {
    title: "Short version",
    target: "40 to 60 words",
    use: "A compact About block, guest profile, or short LinkedIn introduction",
    formula: "I'm [name], a [role] helping [audience] achieve [outcome]. I [specific work], including [proof]. [Human detail].",
    note: "Keep all four ingredients, but give each one only a sentence or clause. Remove background and process details.",
  },
  {
    title: "Full version",
    target: "130 to 170 words",
    use: "Your main About block, LinkedIn About section, or speaker bio",
    formula: "I'm [name], a [role] who helps [audience] achieve [outcome]. I [specific work]. I got here through [relevant path], and I approach the work by [how you work]. My experience includes [proof]. [Human detail]. [Current goal or invitation].",
    note: "Use the extra room for your approach, one or two proof points, and a relevant personal detail. Do not turn it into a full resume.",
  },
]

const bioExamples = [
  {
    role: "Designer",
    title: "From creative passion to a specific customer outcome",
    before:
      "I am a passionate and creative designer who loves bringing ideas to life. I specialize in innovative solutions and think outside the box. I am dedicated to excellence and always strive to exceed expectations. When I am not designing, I enjoy coffee and traveling.",
    problem:
      "This could describe almost any designer. Passion and excellence are claims, not evidence. The audience, actual work, and result are missing, while coffee and travel do not add a useful perspective.",
    line: "I design websites for independent shops, including a bakery redesign that doubled holiday preorders.",
    short:
      "I'm Maya, a web designer for independent shops that want more online orders. I turn confusing menus and clunky checkout paths into simple, welcoming sites. A recent bakery redesign doubled holiday preorders. I started drawing logos for neighborhood food trucks, and I still sketch every first idea on paper.",
    full: `I'm Maya, a web designer for independent shops that want to turn more visits into orders. I design clear, welcoming websites with menus, product pages, and checkout paths that make sense on a phone.

My favorite projects start with customer questions. Can visitors find your hours? Do they understand the special? Can they order without hunting? I use those questions to shape the page, then add a visual style that feels like the shop.

A recent redesign for a neighborhood bakery doubled holiday preorders. Another project helped a ceramic studio organize three product lines into one simple catalog. Those results matter more to me than trendy animation.

Before design, I worked behind a coffee shop counter. That job taught me how small frustrations shape a customer's day. I still start every project with paper sketches.

If your shop has outgrown its current site, I would love to hear what you are building.`,
  },
  {
    role: "Consultant",
    title: "From strategic jargon to a result the right client recognizes",
    before:
      "I am a results-driven strategic consultant with a proven track record of delivering innovative solutions. I leverage deep expertise to help organizations optimize performance and drive transformational change. My client-centric approach ensures excellence at every stage of the engagement.",
    problem:
      "The buzzwords hide the consulting specialty. There is no named client type, specific deliverable, or checkable proof. A tiny nonprofit and a global manufacturer would both read this without knowing whether it was meant for them.",
    line: "I help small nonprofits turn one-time donors into repeat supporters, with fundraising plans that tiny teams can maintain.",
    short:
      "I'm Jordan, a fundraising consultant for small nonprofits with big goals and tiny teams. I build donor communications and campaign plans that staff can maintain after our work ends. One recent client increased repeat donations by 18 percent in six months. I got into this work after organizing a neighborhood coat drive.",
    full: `I'm Jordan, a fundraising consultant for small nonprofits that need steadier revenue without adding work to a tiny team. I create donor communication plans, campaign calendars, and follow-up systems that staff can use after our engagement ends.

My approach starts by listening to the people who write appeals, answer donor questions, and enter gifts. Together, we find where goodwill gets lost, such as a generic thank-you or a donation form with too many steps.

One client increased repeat donations by 18 percent in six months after we changed its welcome series and monthly reporting. For another organization, I turned an overflowing campaign list into a one-page calendar that three part-time staff members could manage.

I began this work by organizing a neighborhood coat drive. Thanking every volunteer showed me that good intentions need practical systems. I still volunteer at that annual drive.

If your nonprofit needs a fundraising plan it can maintain, tell me where your team feels stuck.`,
  },
  {
    role: "Student",
    title: "From motivated student to evidence of what you can already do",
    before:
      "I am a hardworking and motivated computer science student who is passionate about technology. I am a fast learner, a team player, and an excellent problem solver. I am always eager to take on new challenges and expand my skill set. I am currently seeking exciting opportunities in the tech industry.",
    problem:
      "The traits are broad self-assessments, and exciting opportunities gives the reader no way to help. Small projects, student users, coursework, and club experience can provide evidence even without previous employment.",
    line: "Computer science student building accessible study tools, with two campus apps used by 300 classmates.",
    short:
      "I'm Sam, a computer science student who builds accessible study tools for busy classmates. My two campus apps have reached 300 students. I care about making dense information easier to navigate, especially on small screens. I learned to code by modifying game saves, and I still like projects that make learning feel less intimidating.",
    full: `I'm Sam, a computer science student who builds accessible study tools for busy classmates. I turn dense information into clear, useful experiences, especially for people using a phone between classes.

My first project was a flashcard tool for my biology study group. Classmates struggled to find shared notes, so I built one place to review key terms and choose the next topic. Two campus apps I have worked on have reached 300 students. They taught me to test early and revise features that looked clever but confused real users.

I care about keyboard navigation, readable type, and explanations that avoid jargon. I am looking for a software engineering internship where I can learn from experienced developers and contribute to a thoughtful product team.

I learned to code by modifying game saves at my kitchen table. Now I tutor new students in our campus coding club. I still like projects that make learning feel less intimidating.`,
  },
]

const updateTriggers = [
  "Your audience changes, for example from local shops to national retailers.",
  "Your offer changes, or you want a different kind of project, role, or inquiry.",
  "You have stronger proof, such as a new result, project, qualification, or relevant experience.",
  "Your current bio is no longer true, including an old role, goal, or availability.",
]

function wordCount(value: string) {
  return value.trim().split(/\s+/).length
}

function ArticleSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-[#173f35]/10 py-12 sm:py-16" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
        {title}
      </h2>
      <div className="mt-6 space-y-5 text-[17px] leading-8 text-[#435d53]">{children}</div>
    </section>
  )
}

export default function HowToWriteAnAboutMePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: "2026-12-04",
    dateModified: "2026-12-04",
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
      <article>
        <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
          <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
            <Link
              href="/"
              className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] transition hover:text-[#173f35]"
            >
              GetPersonalBrand guides
            </Link>
            <p className="mt-9 text-xs font-extrabold uppercase tracking-[0.2em] text-[#6b8f3d]">
              Three lengths, one honest story
            </p>
            <h1 className="mt-5 max-w-4xl text-[42px] font-extrabold leading-[1.04] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
              How to write an About Me for a one-page site
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
              Stop trying to sound impressive. Write one specific bio, then shape it into a one-line hero, a 50-word introduction, and a 150-word version that still sounds like you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#6b7e74]">
              <span>By GetPersonalBrand</span>
              <span aria-hidden="true">·</span>
              <time dateTime="2026-12-04">December 4, 2026</time>
              <span aria-hidden="true">·</span>
              <span>9 min read</span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
            <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
              <h2 id="quick-answer" className="mt-3 max-w-3xl text-3xl font-extrabold tracking-[-0.04em]">
                Say who you help, what you do, why anyone should believe you, and one true detail that makes you human.
              </h2>
              <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
                Write the full version first. Cut it to about 50 words without changing the facts, then reduce it to one line. Specific details survive editing. Buzzwords are usually the first thing to remove.
              </p>
            </div>
          </section>

          <ArticleSection id="three-lengths" title="Why a one-page site needs three versions">
            <p>
              A separate About page gives you room to expand. A one-page site asks the same story to do several jobs in less space. The hero has seconds to orient a visitor. The About block can add context. A LinkedIn or speaker bio may need to stand alone away from your site.
            </p>
            <p>
              These are not three different personalities. They are three crops of the same accurate story, using the same audience, work, and proof.
            </p>
            <div className="grid gap-4 pt-3 md:grid-cols-3">
              {lengths.map((length) => (
                <section key={length.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
                  <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#6b8f3d]">{length.target}</p>
                  <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">{length.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#62766d]">{length.use}</p>
                </section>
              ))}
            </div>
          </ArticleSection>

          <ArticleSection id="formula" title="The four-part About Me formula">
            <p>
              A useful bio answers four questions quickly. You do not need equal space for each answer, and you should never invent a detail to complete the formula.
            </p>
            <div className="grid gap-4 pt-3 sm:grid-cols-2">
              {ingredients.map((ingredient) => (
                <section key={ingredient.number} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                  <span className="text-xs font-black tracking-[0.15em] text-[#6b8f3d]">{ingredient.number}</span>
                  <h3 className="mt-4 text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">{ingredient.title}</h3>
                  <p className="mt-3 text-base leading-7 text-[#435d53]">{ingredient.prompt}</p>
                  <p className="mt-5 border-t border-[#173f35]/10 pt-4 text-sm leading-6 text-[#62766d]">
                    <strong className="font-extrabold text-[#365f50]">Try this: </strong>{ingredient.example}
                  </p>
                </section>
              ))}
            </div>
            <aside className="rounded-2xl border-l-4 border-[#6b8f3d] bg-[#eef2e7] p-5 text-base leading-7">
              <strong className="font-extrabold text-[#173f35]">Proof does not have to mean a huge metric.</strong> A shipped project, a relevant degree, years of practice, a customer quote you have permission to use, or direct experience can all work. Use only proof you can support.
            </aside>
          </ArticleSection>

          <ArticleSection id="fill-in" title="Copy the formula for each length">
            <p>
              Replace every bracket with something specific and true. If a blank does not fit, delete it instead of padding the sentence. The word ranges are useful limits, not rules that require filler.
            </p>
            <div className="space-y-5 pt-3">
              {lengths.map((length) => (
                <section key={length.title} className="rounded-[26px] border border-[#173f35]/10 bg-white p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">{length.title}</h3>
                    <span className="rounded-full bg-[#eef2e7] px-3 py-1 text-xs font-extrabold text-[#527263]">{length.target}</span>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-[#62766d]"><strong className="text-[#173f35]">Use it for: </strong>{length.use}</p>
                  <p className="mt-5 rounded-2xl bg-[#173f35] p-5 font-mono text-sm leading-7 text-[#eef2e7]">{length.formula}</p>
                  <p className="mt-4 text-base leading-7 text-[#435d53]">{length.note}</p>
                </section>
              ))}
            </div>
            <ol className="mt-4 rounded-2xl bg-[#fff5df] p-6 text-base leading-7 text-[#685845]">
              <li><strong className="text-[#473b2d]">1. Write full:</strong> get the true facts and useful details onto the page.</li>
              <li className="mt-2"><strong className="text-[#473b2d]">2. Cut to short:</strong> keep one proof point and the most relevant human detail.</li>
              <li className="mt-2"><strong className="text-[#473b2d]">3. Reduce to one line:</strong> preserve the audience and outcome, then choose proof or personality.</li>
            </ol>
          </ArticleSection>

          <ArticleSection id="examples" title="Before and after: designer, consultant, and student">
            <p>
              The names, projects, and results below are fictional examples that show how specificity works. Do not copy their claims. Replace them with your own audience, work, evidence, and experience.
            </p>
            <div className="space-y-12 pt-4">
              {bioExamples.map((example) => (
                <section key={example.role} className="overflow-hidden rounded-[28px] border border-[#173f35]/10 bg-white" aria-labelledby={`example-${example.role.toLowerCase()}`}>
                  <div className="bg-[#eef2e7] p-6 sm:p-8">
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#6b8f3d]">{example.role} example</p>
                    <h3 id={`example-${example.role.toLowerCase()}`} className="mt-3 max-w-3xl text-2xl font-extrabold leading-tight tracking-[-0.035em] text-[#173f35] sm:text-3xl">
                      {example.title}
                    </h3>
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="rounded-2xl bg-[#f2f4ee] p-5 sm:p-6">
                      <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#7b6a5c]">Before: broad claims</p>
                      <p className="mt-3 text-base leading-7 text-[#5f6d67]">{example.before}</p>
                      <p className="mt-4 border-t border-[#173f35]/10 pt-4 text-sm leading-6 text-[#62766d]"><strong className="text-[#173f35]">Why it falls flat: </strong>{example.problem}</p>
                    </div>

                    <div className="mt-7 space-y-6">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#6b8f3d]">After: one line · {wordCount(example.line)} words</p>
                        <p className="mt-3 text-xl font-bold leading-8 tracking-[-0.02em] text-[#173f35]">{example.line}</p>
                      </div>
                      <div className="border-t border-[#173f35]/10 pt-6">
                        <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#6b8f3d]">After: short version · {wordCount(example.short)} words</p>
                        <p className="mt-3 text-base leading-8 text-[#435d53]">{example.short}</p>
                      </div>
                      <div className="border-t border-[#173f35]/10 pt-6">
                        <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#6b8f3d]">After: full version · {wordCount(example.full)} words</p>
                        <p className="mt-3 whitespace-pre-line text-base leading-8 text-[#435d53]">{example.full}</p>
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </ArticleSection>

          <ArticleSection id="person" title="Should you use first person or third person?">
            <div className="grid gap-5 sm:grid-cols-2">
              <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <h3 className="text-xl font-extrabold text-[#173f35]">Use first person on your own site</h3>
                <p className="mt-3 text-base leading-7 text-[#435d53]">
                  I and my are the default for a personal one-page site. They sound direct and make the page feel like an introduction rather than a press release. First person also works well for most LinkedIn About sections.
                </p>
              </section>
              <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <h3 className="text-xl font-extrabold text-[#173f35]">Use third person when someone else introduces you</h3>
                <p className="mt-3 text-base leading-7 text-[#435d53]">
                  Speaker pages, event programs, award listings, and company team pages often expect third person. Keep the same facts and plain language. Your name replaces I, not your judgment about what matters.
                </p>
              </section>
            </div>
            <div className="rounded-2xl bg-[#173f35] p-6 text-white sm:p-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#d8ff8d]">The same bio, two voices</p>
              <p className="mt-4 text-base leading-7 text-white/80"><strong className="text-white">First person:</strong> {bioExamples[0].line}</p>
              <p className="mt-3 text-base leading-7 text-white/80"><strong className="text-white">Third person:</strong> Maya designs websites for independent shops, including a bakery redesign that doubled holiday preorders.</p>
            </div>
          </ArticleSection>

          <ArticleSection id="update" title="When to update your About Me">
            <p>
              Review your bio every three months, but rewrite it when something meaningful changes. A regular review catches stale details without making you endlessly polish a page that already works.
            </p>
            <ul className="space-y-4 pt-2">
              {updateTriggers.map((trigger) => (
                <li key={trigger} className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5 text-base leading-7">
                  <Check className="mt-1 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
            <p>
              Update all three lengths together so your hero, About block, and external profiles do not tell different stories. Read the one-line version aloud. If it sounds like something you would never say, replace the polished phrase with the plain one.
            </p>
          </ArticleSection>

          <section className="border-t border-[#173f35]/10 py-12 sm:py-16" aria-labelledby="final-check">
            <div className="rounded-[28px] border border-[#173f35]/10 bg-white p-6 sm:p-9">
              <h2 id="final-check" className="text-2xl font-extrabold tracking-[-0.035em] text-[#173f35] sm:text-3xl">Your final five-minute check</h2>
              <ul className="mt-6 grid gap-4 text-base leading-7 text-[#435d53] sm:grid-cols-2">
                {[
                  "A stranger can tell who the bio is for.",
                  "The work and outcome use concrete verbs and nouns.",
                  "At least one detail provides honest proof.",
                  "The human detail adds perspective, not filler.",
                  "All three versions agree on the same facts.",
                  "Every claim is true and comfortable to make public.",
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-1 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263]">Put the full version to work</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Your About Me is ready for a home.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Paste your 150-word version into the About block of a free GetPersonalBrand site. Add your one-line version to the hero, then share one clear page.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Add your bio to a free site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
