import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check, X } from "lucide-react"

const articlePath = "/blog/personal-website-for-college-students"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Personal website for college students: a 3-section site when you have little experience"
const description =
  "Build a personal website for college students with three sections: About, Projects, and Contact. Turn coursework, clubs, jobs, and volunteering into proof, even with little experience."

export const metadata: Metadata = {
  title: { absolute: "Personal Website for College Students: A Simple 3-Section Guide" },
  description,
  keywords: [
    "personal website for college students",
    "student personal website",
    "student portfolio with no experience",
    "what to put on a student website",
    "college student portfolio",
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
    title: "Personal Website for College Students: A Simple 3-Section Guide",
    description,
    images: ["/share-card.png"],
  },
}

const sections = [
  {
    number: "01",
    name: "About",
    job: "Say who you are, what you are studying or making, and what opportunity you want next.",
    recipe: "Start with your name and one plain sentence. Then add what you are looking for, such as a summer internship, a research role, freelance work, or a campus collaboration.",
    example: "I'm Sam, a biology student who enjoys turning research into clear visual explanations. I'm looking for a summer research internship where I can help with data collection and science communication.",
    avoid: "A paragraph full of hardworking, passionate, and motivated. Those claims take space without showing what you have done.",
  },
  {
    number: "02",
    name: "Projects",
    job: "Give two or three specific examples of work you have already done.",
    recipe: "For each project, write a title, one sentence about the problem or assignment, one sentence about your role, and a result or lesson. Add an image, document, or link only when you have permission to share it.",
    example: "Campus composting proposal: Analyzed survey responses from 120 students and designed the final charts for a four-person sustainability project. My role was data cleaning and visualization.",
    avoid: "Calling every class assignment a professional client project. Name the context honestly and make your individual contribution clear.",
  },
  {
    number: "03",
    name: "Contact",
    job: "Tell the right visitor what to contact you about and provide one reliable way to do it.",
    recipe: "Use a short invitation plus an email address or contact form. Match the invitation to the goal in your About section so the whole page points to the same next step.",
    example: "Know of a research internship or a science communication project? Send me a message. I check this inbox every weekday.",
    avoid: "A generic Feel free to reach out followed by six social icons. One clear route is easier to use and easier to maintain.",
  },
]

const projectSources = [
  {
    source: "Coursework",
    prompt: "Choose a research paper, lab report, design, presentation, app, analysis, or group assignment with something concrete to show.",
    role: "Explain the assignment in plain language, then name your part: conducted interviews, built the prototype, analyzed the data, or edited the final report.",
    example: "Marketing research project: Interviewed eight students about textbook costs and turned the findings into three recommendations for the campus bookstore.",
  },
  {
    source: "Club work",
    prompt: "Use an event, campaign, budget, newsletter, website, fundraiser, or recurring responsibility, even if your title was simply member.",
    role: "Name what you organized or improved. Attendance, money raised, or work completed can be useful, but a clear description is enough when you do not have numbers.",
    example: "Coding club workshop: Prepared a beginner exercise and helped 15 students debug their first Python program during a one-hour session.",
  },
  {
    source: "Part-time jobs",
    prompt: "Look for evidence of reliability, communication, organization, customer service, or problem solving rather than excluding a job because it is unrelated to your major.",
    role: "Describe a task you owned and what it taught you. Keep customer and employer information private, and do not invent performance figures.",
    example: "Weekend café shift: Reorganized the pickup shelf and order labels so customers could find drinks without waiting for staff direction.",
  },
  {
    source: "Volunteering",
    prompt: "Include a donation drive, tutoring session, community event, accessibility effort, or other work where you contributed something visible.",
    role: "Explain who the work served and what you personally did. Ask before publishing photographs or names of participants.",
    example: "Community reading program: Built a weekly signup sheet and prepared reading activities for two Saturday sessions at the local library.",
  },
]

const privateDetails = [
  {
    item: "Your birthday or full date of birth",
    reason: "A recruiter does not need it, and publishing it adds an unnecessary identity detail to a public page.",
  },
  {
    item: "Your home or dorm address",
    reason: "Use a city or region only when location is relevant. Contact can happen through email or a form without revealing where you live.",
  },
  {
    item: "Private contact details and personal accounts",
    reason: "Choose one professional email and only the social profiles you are comfortable discussing with an employer or instructor.",
  },
  {
    item: "Other people's private information",
    reason: "Remove student names, survey responses, client details, and private photos unless you have permission and a clear reason to publish them.",
  },
  {
    item: "Claims you cannot support",
    reason: "Do not turn a group project into solo work, inflate a result, or list a skill you could not discuss in an interview.",
  },
]

const linkPlacements = [
  {
    place: "Resume header",
    instruction: "Put the address beside your email and LinkedIn on the contact line below your name. Export the resume as a PDF and click the link before sending it.",
  },
  {
    place: "LinkedIn",
    instruction: "Add the complete address to your profile's website field. You can also feature it near the top of your profile so it is easy to find.",
  },
  {
    place: "Handshake",
    instruction: "Add your public address to your profile's website or links area. Check the employer-visible profile preview to confirm that the link works and your site matches your application.",
  },
  {
    place: "Email signature",
    instruction: "Use one short line under your name, such as Portfolio: followed by your address. This is especially useful when contacting professors, alumni, or internship coordinators.",
  },
]

const semesterChecklist = [
  "Replace the weakest project with a stronger one from the semester. Two or three good examples are enough.",
  "Change what you are looking for if your goal, availability, major, or graduation date has changed.",
  "Add any new club, job, research, or volunteer role, and remove roles you no longer want to emphasize.",
  "Open every project and profile link. Send yourself a test message through your listed contact method.",
  "Review the page for old dates, private details, and claims that no longer match your current experience.",
]

const buildSteps: { time: string; step: string; instruction: ReactNode }[] = [
  { time: "5 minutes", step: "Choose your goal", instruction: "Write one sentence naming the opportunity you want and the person you want to reach." },
  { time: "10 minutes", step: "Write About", instruction: "Use one line about who you are and what you do, followed by what you are looking for." },
  { time: "15 minutes", step: "Choose and describe two or three projects", instruction: "Use the project formula. Include coursework, a club, a job, or volunteering where it provides the best evidence." },
  { time: "5 minutes", step: "Add Contact", instruction: "Write a specific invitation and add one email address or contact form." },
  {
    time: "5 minutes",
    step: "Run the privacy check",
    instruction: (
      <>
        Use the{" "}
        <Link href="#leave-off" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
          What to keep off checklist
        </Link>{" "}
        to remove personal details, private material, unsupported claims, and anything you do not want an employer to find.
      </>
    ),
  },
  { time: "5 minutes", step: "Publish and place the link", instruction: "Open the public page on your phone, test every link, then add the address to your resume, LinkedIn, Handshake, and email signature." },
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

export default function PersonalWebsiteForCollegeStudentsPage() {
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
            No long resume required
          </p>
          <h1 className="mt-5 max-w-4xl text-[42px] font-extrabold leading-[1.04] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            You do not need clients, a long internship history, or a dozen portfolio pieces. Start with a short About, two or three honest projects, and one way to contact you.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#6b7e74]">
            <span>By GetPersonalBrand</span>
            <span aria-hidden="true">·</span>
            <time dateTime="2026-12-16">December 16, 2026</time>
            <span aria-hidden="true">·</span>
            <span>7 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 max-w-3xl text-3xl font-extrabold tracking-[-0.04em]">
              Should a student have a personal website? Yes, when you want one current place to show what you can do.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
              A small site can give a professor, recruiter, club leader, or collaborator more context than a resume alone. It does not need to be impressive in scale. It needs to make your interests, real work, and next goal easy to understand.
            </p>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/75">
              Use three sections: About, Projects, and Contact. If you have only two projects, publish two. A clear small site is more useful than an unfinished large one.
            </p>
          </div>
        </section>

        <ArticleSection id="three-sections" title="The 3-section student website">
          <p>
            Think of the page as a short introduction followed by evidence and a next step. You can write all three sections in a notes app before choosing colors, fonts, or a template.
          </p>
          <div className="mt-8 space-y-6">
            {sections.map((section) => (
              <section key={section.name} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-8" aria-labelledby={`section-${section.name.toLowerCase()}`}>
                <div className="flex items-center gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-xs font-black text-[#173f35]">
                    {section.number}
                  </span>
                  <h3 id={`section-${section.name.toLowerCase()}`} className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">
                    {section.name}
                  </h3>
                </div>
                <p className="mt-4 font-semibold text-[#365f50]">{section.job}</p>
                <p className="mt-3 text-base leading-7">{section.recipe}</p>
                <div className="mt-5 rounded-2xl bg-[#eef2e7] p-5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#55732f]">Example</p>
                  <p className="mt-2 text-base leading-7">{section.example}</p>
                </div>
                <p className="mt-4 text-base leading-7"><strong className="text-[#173f35]">Skip this: </strong>{section.avoid}</p>
              </section>
            ))}
          </div>
          <p className="text-base leading-7">
            The names and examples in this guide are fictional. Use their structure, not their claims. Your own project details are what make the page credible.
          </p>
        </ArticleSection>

        <ArticleSection id="what-counts" title="What counts as a project when you have little experience">
          <p>
            A project is a piece of work with a purpose, something you contributed, and something you can explain. It does not need a paying client or an official internship title. Start with these four sources and pick the best two or three.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {projectSources.map((project) => (
              <section key={project.source} className="rounded-3xl border border-[#173f35]/10 bg-white p-6" aria-labelledby={`project-${project.source.toLowerCase().replaceAll(" ", "-")}`}>
                <h3 id={`project-${project.source.toLowerCase().replaceAll(" ", "-")}`} className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">
                  {project.source}
                </h3>
                <p className="mt-3 text-base leading-7">{project.prompt}</p>
                <p className="mt-3 text-base leading-7"><strong className="text-[#173f35]">Your role: </strong>{project.role}</p>
                <p className="mt-4 border-t border-[#173f35]/10 pt-4 text-sm leading-6 text-[#62766d]"><strong className="text-[#365f50]">Example: </strong>{project.example}</p>
              </section>
            ))}
          </div>
          <aside className="rounded-2xl border-l-4 border-[#6b8f3d] bg-[#eef2e7] p-5 text-base leading-7">
            <strong className="font-extrabold text-[#173f35]">Use this four-part project formula: </strong>
            what it was, who or what it was for, your specific role, and the result or lesson. If there was no measurable result, describe what you finished or learned instead of inventing a number.
          </aside>
        </ArticleSection>

        <ArticleSection id="leave-off" title="What to keep off your public student website">
          <p>
            Your site may be visible to employers, classmates, strangers, and automated scrapers. Publish only what helps with the introduction and is safe to leave public. A shorter page also makes the privacy review easier.
          </p>
          <ul className="space-y-4">
            {privateDetails.map((detail) => (
              <li key={detail.item} className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5 text-base leading-7">
                <X className="mt-1 size-5 shrink-0 text-[#a2563d]" strokeWidth={2.5} aria-hidden="true" />
                <span><strong className="text-[#173f35]">{detail.item}.</strong> {detail.reason}</span>
              </li>
            ))}
          </ul>
          <p>
            Before publishing, use this checklist to review your contact details, photos, documents, and project materials. Check linked resume files too, since they can reveal information that is not visible on the page itself.
          </p>
        </ArticleSection>

        <ArticleSection id="share-link" title="Where to put your website link">
          <p>
            Publishing is only half the task. Put the same public address in the places where someone already wants to learn more about you. Copy it from your published site so every placement uses the current address.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {linkPlacements.map((placement) => (
              <section key={placement.place} className="rounded-3xl border border-[#173f35]/10 bg-white p-6" aria-labelledby={`placement-${placement.place.toLowerCase().replaceAll(" ", "-")}`}>
                <h3 id={`placement-${placement.place.toLowerCase().replaceAll(" ", "-")}`} className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">
                  {placement.place}
                </h3>
                <p className="mt-3 text-base leading-7">{placement.instruction}</p>
              </section>
            ))}
          </div>
          <p className="text-base leading-7">
            Use the full address with https:// in forms that require a URL. On a printed resume, the short readable address is usually enough, but keep the exported PDF link clickable and test it.
          </p>
        </ArticleSection>

        <ArticleSection id="one-sitting" title="Build the free site in one 45-minute sitting">
          <p>
            Set a timer so design choices do not consume the time you need for the content. The goal of this session is a useful published page, not a perfect one.
          </p>
          <ol className="mt-8 list-none space-y-4 pl-0">
            {buildSteps.map(({ time, step, instruction }, index) => (
              <li key={step} className="flex gap-4 rounded-2xl border border-[#173f35]/10 bg-white p-5 sm:p-6">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">{index + 1}</span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#55732f]">{time}</p>
                  <h3 className="mt-1 text-lg font-extrabold text-[#173f35]">{step}</h3>
                  <p className="mt-2 text-base leading-7">{instruction}</p>
                </div>
              </li>
            ))}
          </ol>
        </ArticleSection>

        <ArticleSection id="each-semester" title="Update it once each semester">
          <p>
            Put a 15-minute reminder near the end of each semester, after finals or when a major project is complete. Your first version is not a commitment to keep every section forever. It is a starting point you can improve with each new experience.
          </p>
          <ul className="space-y-4 pt-2">
            {semesterChecklist.map((item) => (
              <li key={item} className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5 text-base leading-7">
                <Check className="mt-1 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            If nothing meaningful changed, a quick link and privacy check is enough. Do not add filler just to make the site look active. Current, accurate, and small beats frequently updated and unfocused.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263]">Your experience is enough to start</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Turn three simple sections into your student website.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Build a free GetPersonalBrand site with your short About, two or three real projects, and a clear Contact section. Publish first, then improve it each semester.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Build your free student website
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
