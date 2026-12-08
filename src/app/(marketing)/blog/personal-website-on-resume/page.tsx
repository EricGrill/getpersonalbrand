import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check, X } from "lucide-react"

const articlePath = "/blog/personal-website-on-resume"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Should you put a personal website on your resume? Where it goes and how to tell if recruiters open it"
const description =
  "When a personal website helps a job application and when it doesn't, exactly where to put the link on your resume, LinkedIn and email signature, and how to check whether anyone opened it."

export const metadata: Metadata = {
  title: { absolute: "Personal Website on Your Resume: Where It Goes and How to Tell If It's Opened" },
  description,
  keywords: [
    "personal website on resume",
    "portfolio link on resume",
    "website on linkedin profile",
    "personal website for job search",
    "do recruiters look at personal websites",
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
    title: "Personal Website on Your Resume: Where It Goes and How to Tell If It's Opened",
    description,
    images: ["/share-card.png"],
  },
}

const helps = [
  "Your work can be shown: design, writing, code, photography, marketing campaigns, research, video, architecture.",
  "You are changing careers and your job titles don't show what you can do yet. Projects on a site can.",
  "You freelance, consult or speak, so clients and hiring managers search your name before they reply.",
  "Your resume has to leave things out, such as case studies, publications or talks, and you want one place that holds them.",
]

const doesNot = [
  "Hiring in your field is decided mainly by licences, certifications and years of experience, for example nursing, accounting, skilled trades and many government roles. A site won't hurt, but few people will open it.",
  "The site repeats your resume and adds nothing. A recruiter who clicks finds the same page twice.",
  "It is out of date, unfinished or says \"coming soon\". An empty site is worse than no link.",
  "It has anything you wouldn't show an employer: old jokes, a different job title, political posts you don't want in an interview.",
]

const placements = [
  {
    place: "Resume header",
    where:
      "On the contact line under your name, next to your email, phone, city and LinkedIn. Put it in the body of the document, not in the Word or Google Docs header area: some applicant tracking systems skip that area when they read your resume.",
    linkText: "The bare address, such as jordanlee.com. Leave out https:// and www. In portfolio-led fields, a label helps: \"Portfolio: jordanlee.com\".",
    avoid: "\"Click here\", \"My website\" or a full address with https:// and a tracking tag. People read the text; a PDF reader may not keep the link clickable.",
  },
  {
    place: "LinkedIn contact info",
    where:
      "Open your profile, choose Contact info, then the pencil to edit it, and add your address under Website. Pick the type that fits: Portfolio, Personal, Blog or Company.",
    linkText: "LinkedIn shows the address itself, so the type you choose is the label. Choose Portfolio if your site shows your work.",
    avoid: "Leaving the old address of a site you no longer update. Recruiters do click it.",
  },
  {
    place: "LinkedIn Featured section",
    where:
      "Under Add profile section, choose Recommended, then Add featured, then Add a link. Featured sits near the top of your profile, so it is the most visible place for your site on LinkedIn.",
    linkText:
      "LinkedIn builds a preview card from your site's title, description and share image. Edit the title to say what is there, such as \"Jordan Lee: product design case studies\".",
    avoid: "A card with a blank image or a page title like \"Home\". Check how the preview looks before you save it.",
  },
  {
    place: "Email signature",
    where: "One line under your name and the role you want, in every email you send to recruiters and hiring managers.",
    linkText: "The address as clickable text, with a few words on what it is: \"jordanlee.com: product design portfolio\".",
    avoid: "A long signature with five social icons. One link people understand beats five they have to guess at.",
  },
  {
    place: "Application form fields",
    where:
      "Most online application forms have a Website, Portfolio or Other link field. Fill it in even if your address is already on your resume: the field is often shown to the recruiter on its own.",
    linkText: "The full address, starting with https://, so the form accepts it and the link works when clicked.",
    avoid: "Pasting your LinkedIn address into the website field. Use the LinkedIn field for that.",
  },
]

const firstScreen = [
  "Your name and the job you want, in the same words as your resume. If your resume says \"Product designer\", don't let your site say \"Creative storyteller\".",
  "One sentence on what you do and for whom.",
  "Two or three pieces of proof near the top: projects, results, writing samples or talks, each with a one-line summary.",
  "A clear way to get your resume and contact you, visible without scrolling.",
  "A page that loads quickly and works on a phone. Recruiters often check candidates on their phones between meetings.",
]

const signals = [
  {
    name: "Views around the day you applied",
    text: "Keep a simple log of each application: date, company and the country the role is in. Then look at the daily views chart for that day and the following week or so. A rise in views a few days after an application, when you shared the link nowhere else, is a reasonable sign that someone involved in that hiring process looked.",
  },
  {
    name: "Referrers",
    text: "The referrer is the site a visitor came from. A visit from your LinkedIn profile usually shows as linkedin.com. A click on the link in a PDF resume, an email or a messaging app usually arrives without one and is counted as Direct. If a recruiter opens your site from inside an applicant tracking system, the system's site sometimes appears as the referrer, though many hide it and the visit lands under Direct.",
  },
  {
    name: "Countries and devices",
    text: "If you applied to a company in another country and a visit from that country appears the same week, that is a good sign. Desktop visits on weekdays often come from people at work; a burst of phone visits in the evening is more likely to be friends you sent the link to.",
  },
  {
    name: "Link clicks",
    text: "Clicks show that someone went past the first screen. Add a link to your resume PDF and to your strongest project, and watch their clicks. A resume download a week after an application is one of the clearest signals a personal site can give you.",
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

export default function PersonalWebsiteOnResumePage() {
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
            Most advice stops at &quot;it depends on your field&quot;. This guide gives you the exact places to put the link, what the link text should say, what a recruiter should see when they open it, and how to check whether anyone did.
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
              Yes, if the site shows something your resume can&apos;t. Put it where recruiters look, then check the numbers.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              Add the link if your site shows work, proof or context that doesn&apos;t fit on a resume, and it is current. Put it on your resume&apos;s contact line, in LinkedIn contact info and the Featured section, and in your email signature. Fill in the website field on application forms too.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              Many recruiters will never click it, and that&apos;s fine: the site is for the ones who want to know more. To see whether it is being opened, compare your site&apos;s views, referrers and link clicks with the dates you applied.
            </p>
          </div>
        </section>

        <ArticleSection id="when" title="When a personal website helps, and when it doesn't">
          <p>
            A personal website is a place to show what a one-page resume can&apos;t. Whether that matters depends on how people in your field decide who to interview.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7" aria-labelledby="helps-title">
              <h3 id="helps-title" className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">It helps when</h3>
              <ul className="mt-4 space-y-3">
                {helps.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                    <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7" aria-labelledby="doesnt-title">
              <h3 id="doesnt-title" className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Leave it off when</h3>
              <ul className="mt-4 space-y-3">
                {doesNot.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                    <X className="mt-1.5 size-4 shrink-0 text-[#a2563d]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <p>
            Be realistic about what a link can do. Recruiters skim resumes quickly, and many decide from the resume alone. A site rarely gets you an interview on its own. What it does well is answer the next question for the people who are already interested: &quot;Can I see the work?&quot;
          </p>
        </ArticleSection>

        <ArticleSection id="placements" title="Exactly where to put the link, and what it should say">
          <p>
            Put the same address everywhere. If you have a custom domain, use it in all five places so people see one name.
          </p>
          <div className="mt-8 space-y-6">
            {placements.map((placement, index) => (
              <section key={placement.place} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7" aria-labelledby={`placement-${index + 1}`}>
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <h3 id={`placement-${index + 1}`} className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">
                    {placement.place}
                  </h3>
                </div>
                <dl className="mt-4 space-y-3 text-base leading-7 text-[#435d53]">
                  <div>
                    <dt className="font-bold text-[#173f35]">Where</dt>
                    <dd>{placement.where}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#173f35]">Link text</dt>
                    <dd>{placement.linkText}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#173f35]">Avoid</dt>
                    <dd>{placement.avoid}</dd>
                  </div>
                </dl>
              </section>
            ))}
          </div>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">What the resume contact line looks like</h3>
            <p className="mt-4 overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white px-5 py-4 font-mono text-sm leading-6 text-[#173f35]">
              Jordan Lee · Product designer
              <br />
              jordan@example.com · (555) 010-0199 · Denver, CO · linkedin.com/in/jordanlee · Portfolio: jordanlee.com
            </p>
            <p className="mt-4 text-base leading-7">
              Export the resume as a PDF and click every link in it before you send it. Some exports drop links or turn them into plain text.
            </p>
          </div>
        </ArticleSection>

        <ArticleSection id="first-ten-seconds" title="What a recruiter should see in the first 10 seconds">
          <p>
            Someone who clicks from your resume already knows your name and work history. They want to check one thing quickly, usually whether the work is real and as good as the resume suggests. Open your site on a phone and check that the first screen shows:
          </p>
          <ul className="space-y-3">
            {firstScreen.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            Then cut anything that pulls the other way: a hobby blog you stopped updating, a long list of every social profile you have, a job title that doesn&apos;t match the jobs you are applying for. If you are applying for two different kinds of role, lead with the one you want most.
          </p>
        </ArticleSection>

        <ArticleSection id="did-they-open-it" title="How to tell whether anyone opened it">
          <p>
            Website analytics show that a visit happened, where it came from and what the visitor clicked. They don&apos;t show who it was: visitors are anonymous, and a view the day after you applied isn&apos;t proof it was that recruiter. Read the numbers as patterns, not as a list of names.
          </p>
          <div className="mt-8 space-y-6">
            {signals.map((signal) => (
              <section key={signal.name} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{signal.name}</h3>
                <p className="mt-3 text-base leading-7 text-[#435d53]">{signal.text}</p>
              </section>
            ))}
          </div>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Telling the placements apart</h3>
            <p className="mt-4 text-base leading-7">
              The common advice is to use a different tagged link in each place, so your analytics can tell them apart. That works with tools that read link tags. The GetPersonalBrand dashboard groups visits by the referring site instead, so a tag on your resume link won&apos;t get its own row there.
            </p>
            <p className="mt-4 text-base leading-7">
              You can still tell the placements apart, because each one tends to leave a different trace:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-7 marker:text-[#55732f]">
              <li>LinkedIn contact info and Featured: shows as linkedin.com.</li>
              <li>Resume PDF and email signature: mostly Direct, so match them to your application and email dates.</li>
              <li>Application forms: Direct, or sometimes the hiring system&apos;s site.</li>
            </ul>
            <p className="mt-4 text-base leading-7">
              To make the dates easier to read, change one thing at a time. Update your LinkedIn Featured link one week and send applications the next, rather than doing everything on the same day. Keep the link on your resume as your plain, readable address: a shortened or tagged link looks less trustworthy on a resume, and some readers check where a link goes before they click.
            </p>
          </div>
        </ArticleSection>

        <ArticleSection id="checklist" title="A 15-minute setup before your next application">
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Decide whether your site shows something your resume can&apos;t. If not, fix the site first or leave the link off.</li>
            <li>Make the first screen match the job you want: title, one sentence, two or three pieces of proof, resume and contact links.</li>
            <li>Add the address to your resume contact line and test it in the exported PDF.</li>
            <li>Add it to LinkedIn contact info and to Featured, and check the preview card.</li>
            <li>Add it to your email signature.</li>
            <li>Start an application log with the date, company and country of each application.</li>
            <li>A week after each batch of applications, check views, referrers, countries and link clicks for those dates.</li>
          </ol>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Publish a site worth the link.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            GetPersonalBrand gives you a free personal site with your links, projects and story in one place, plus a dashboard showing page views, link clicks, referrers, devices and countries. Publish it, put the address on your resume and LinkedIn, and see what happens after you apply.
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
