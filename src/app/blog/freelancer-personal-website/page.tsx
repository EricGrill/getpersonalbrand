import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { MarketingFooter } from "@/components/marketing/marketing-footer"
import { MarketingHeader } from "@/components/marketing/marketing-header"

const title = "The one-page freelancer website that gets you hired"
const description = "Build a minimum viable freelancer personal website with one clear headline, three projects, a testimonial, and a contact form that wins client work."
const publishedAt = "2026-12-04"

export const metadata: Metadata = {
  title,
  description,
  keywords: ["freelancer personal website", "freelance website", "freelancer portfolio", "one-page website"],
  alternates: { canonical: "/blog/freelancer-personal-website" },
  openGraph: {
    type: "article",
    title,
    description,
    url: "/blog/freelancer-personal-website",
    publishedTime: publishedAt,
    modifiedTime: publishedAt,
    authors: ["GetPersonalBrand"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
}

function ArticleSection({ id, title: heading, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-[#173f35]/10 pt-10">
      <h2 className="text-2xl font-extrabold leading-tight tracking-[-0.035em] text-[#173f35] sm:text-3xl">{heading}</h2>
      <div className="mt-5 space-y-5 text-base leading-8 text-[#435d53]">{children}</div>
    </section>
  )
}

function ArticleLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/50 underline-offset-4 transition hover:decoration-[#365f50]">
      {children}
    </a>
  )
}

export default function FreelancerPersonalWebsitePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: publishedAt,
    dateModified: publishedAt,
    mainEntityOfPage: "https://getpersonalbrand.com/blog/freelancer-personal-website",
    author: { "@type": "Organization", name: "GetPersonalBrand", url: "https://getpersonalbrand.com" },
    publisher: { "@type": "Organization", name: "GetPersonalBrand", url: "https://getpersonalbrand.com" },
  }

  return (
    <div className="min-h-screen bg-[#f7f8f2] text-[#173f35]">
      <MarketingHeader />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <article>
          <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
            <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
              <Link href="/blog" className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] transition hover:text-[#173f35]">
                Blog / Freelancing
              </Link>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] sm:text-6xl">{title}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263]">
                Services, proof, contact. That is the smallest useful freelancer personal website, and it is enough to help a potential client take the next step.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
                <time dateTime={publishedAt}>December 4, 2026</time>
                <span>8 min read</span>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="space-y-5 text-base leading-8 text-[#435d53]">
              <p className="text-xl leading-9 text-[#173f35]">
                Yes, you need a website as a freelancer, even when your leads come from a marketplace, referrals, or social media. But you do not need a blog, ten service pages, or a custom logo before you publish.
              </p>
              <p>
                A potential client who discovers your work anywhere else still needs to answer three questions: Can this person solve my problem? Have they done it well before? How do I start a conversation? One focused page can answer all three.
              </p>
            </div>

            <aside className="my-10 rounded-3xl bg-[#173f35] p-7 text-white sm:p-9" aria-labelledby="minimum-layout-heading">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The minimum viable layout</p>
              <h2 id="minimum-layout-heading" className="mt-3 text-2xl font-extrabold tracking-[-0.035em]">One page, three jobs, in this order</h2>
              <ol className="mt-6 grid gap-5 sm:grid-cols-3">
                <li className="rounded-2xl bg-white/10 p-5">
                  <span className="text-xs font-black text-[#d8ff8d]">01 / SERVICES</span>
                  <p className="mt-3 text-sm leading-6 text-white/80">Say what you do, who it is for, and what result they can expect.</p>
                </li>
                <li className="rounded-2xl bg-white/10 p-5">
                  <span className="text-xs font-black text-[#d8ff8d]">02 / PROOF</span>
                  <p className="mt-3 text-sm leading-6 text-white/80">Show three relevant projects and one specific client testimonial.</p>
                </li>
                <li className="rounded-2xl bg-white/10 p-5">
                  <span className="text-xs font-black text-[#d8ff8d]">03 / CONTACT</span>
                  <p className="mt-3 text-sm leading-6 text-white/80">Ask for the few details you need to reply with a useful next step.</p>
                </li>
              </ol>
            </aside>

            <nav className="mb-12 rounded-2xl border border-[#173f35]/10 bg-white p-6" aria-label="On this page">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#6b8f3d]">On this page</p>
              <ol className="mt-4 grid gap-2 text-sm font-semibold text-[#365f50] sm:grid-cols-2">
                <li><a href="#why" className="hover:underline">1. Why a site still helps</a></li>
                <li><a href="#headline" className="hover:underline">2. Write the headline</a></li>
                <li><a href="#proof" className="hover:underline">3. Choose your proof</a></li>
                <li><a href="#contact" className="hover:underline">4. Make contact easy</a></li>
                <li><a href="#sharing" className="hover:underline">5. Put your link to work</a></li>
                <li><a href="#checklist" className="hover:underline">6. Run the final check</a></li>
              </ol>
            </nav>

            <div className="space-y-12">
              <ArticleSection id="why" title="1. Why a site helps when clients already find you elsewhere">
                <p>
                  Marketplaces and social networks are discovery channels. Your website is the place where someone can check your fit without platform rankings, competing profiles, or a distracting feed. It gives the person evaluating you a consistent story and a direct route to your inbox.
                </p>
                <p>
                  This matters before the first reply. A referral can look you up after hearing your name. A marketplace client can compare your profile with the work on your site. A prospect can follow the link in your proposal to see whether your examples match their project. Your site does not replace the channel that introduced you. It supports the decision that comes next.
                </p>
                <p>
                  It also gives you control over the details a profile template may not fit: the clients you want, the problems you prefer, and the exact work you want more of. Keep a marketplace profile if it brings leads. Keep posting if social brings leads. Just point both toward a page built to turn interest into a conversation.
                </p>
              </ArticleSection>

              <ArticleSection id="headline" title="2. Start with a headline that says what you do, for whom, and to what end">
                <p>
                  Your name belongs in the header. Your main headline should do a harder job. Use this formula: <strong className="font-semibold text-[#173f35]">what you do + for whom + the result</strong>.
                </p>
                <div className="rounded-2xl bg-[#e9edff] p-6">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#596879]">Formula in practice</p>
                  <ul className="mt-4 space-y-3 text-sm leading-7 text-[#435d53]">
                    <li><strong className="text-[#173f35]">Weak:</strong> Creative designer and passionate problem solver.</li>
                    <li><strong className="text-[#173f35]">Clear:</strong> I design Shopify stores for independent food brands that want more online sales.</li>
                    <li><strong className="text-[#173f35]">Clear:</strong> I write email onboarding for B2B software teams that want more trial users to become customers.</li>
                    <li><strong className="text-[#173f35]">Clear:</strong> I edit remote interviews for podcast hosts who want a polished episode without spending their week in a timeline.</li>
                  </ul>
                </div>
                <p>
                  Specific does not mean exaggerated. Do not promise a revenue increase you cannot support. A useful result can be a finished website, a clearer sales message, a faster editing process, or another outcome your service is actually designed to deliver.
                </p>
                <p>
                  Follow the headline with one sentence about how you work or what you offer, then a button such as <strong className="font-semibold text-[#173f35]">Tell me about your project</strong>. Link that button to the contact section. A visitor should not have to hunt for the next step.
                </p>
              </ArticleSection>

              <ArticleSection id="proof" title="3. Prove the headline with three projects and one testimonial">
                <p>
                  More samples are not automatically more persuasive. Three closely matched projects make it easier for a prospect to recognize their own problem than a large archive of unrelated work.
                </p>
                <h3 className="pt-2 text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">Choose projects for relevance, not just polish</h3>
                <p>Use these three filters:</p>
                <ul className="list-disc space-y-3 pl-5 marker:text-[#6b8f3d]">
                  <li><strong className="font-semibold text-[#173f35]">Similar problem:</strong> the client needed the kind of result you now advertise.</li>
                  <li><strong className="font-semibold text-[#173f35]">Visible contribution:</strong> you can explain the part you personally delivered.</li>
                  <li><strong className="font-semibold text-[#173f35]">Permission to share:</strong> the work and any results are approved for public use. Remove anything still covered by confidentiality terms.</li>
                </ul>
                <p>
                  New freelancers can use self-initiated work, a nonprofit project, or a before-and-after redesign. Label the project honestly. A concept project can demonstrate your approach, but it should never be presented as paid client work.
                </p>
                <h3 className="pt-2 text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">Give every project a two-line caption</h3>
                <p>
                  A screenshot alone asks the visitor to guess why the work matters. Add two short lines below it:
                </p>
                <div className="rounded-2xl border border-[#173f35]/10 bg-white p-6">
                  <p className="text-sm leading-7"><strong className="text-[#173f35]">Line 1: Problem and contribution.</strong> A local bakery needed online ordering, so I designed and built its mobile ordering flow.</p>
                  <p className="mt-3 text-sm leading-7"><strong className="text-[#173f35]">Line 2: Outcome or useful detail.</strong> The new flow reduced the ordering process from five screens to three.</p>
                </div>
                <p>
                  Use a measured outcome when you have permission and evidence. Otherwise, describe a concrete deliverable or improvement. Link to a live project or a larger image only when it adds useful context.
                </p>
                <h3 className="pt-2 text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">Put the testimonial after the work</h3>
                <p>
                  Place one short testimonial directly after the three projects, while the evidence is fresh. Choose a quote that confirms the same promise as your headline. Include the client&apos;s name, role, and company when they agree. A specific sentence about communication, reliability, or the project result is more useful than a paragraph of general praise.
                </p>
              </ArticleSection>

              <ArticleSection id="contact" title="4. Make contacting you the easiest part of the page">
                <p>
                  End the page with a direct invitation: <strong className="font-semibold text-[#173f35]">Have a project like this? Tell me what you are working on.</strong> Then give the visitor a working way to reach you.
                </p>
                <h3 className="pt-2 text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">Contact form versus a bare email address</h3>
                <p>
                  A form keeps a visitor on your site and collects the same useful details from every inquiry. A visible email address lets someone write from their usual email app, keep a sent copy, and contact you without filling out fields. The right choice depends on how you want to handle inquiries, not on a universal rule that one is safer.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-[#e6f4ff] p-6">
                    <h4 className="font-extrabold text-[#173f35]">A form is useful for</h4>
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 marker:text-[#527263]">
                      <li>Collecting project details in a consistent format</li>
                      <li>Keeping your public email address less exposed</li>
                      <li>Applying spam checks before a message reaches you</li>
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-[#fff0df] p-6">
                    <h4 className="font-extrabold text-[#173f35]">An email address is useful for</h4>
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 marker:text-[#94735e]">
                      <li>Letting people use their preferred email app</li>
                      <li>Giving senders their own copy of the message</li>
                      <li>Providing a familiar alternative to a form</li>
                    </ul>
                  </div>
                </div>
                <p>
                  Keep the spam claim balanced. <ArticleLink href="https://wpforms.com/contact-form-vs-email-address-which-is-better/">WPForms recommends forms for structured inquiries and filtering</ArticleLink>, while also noting that forms themselves attract automated submissions. In a 2025 exchange, <ArticleLink href="https://danq.me/2025/10/11/email-vs-contact-form-spam/">Dan Q described David Bushell&apos;s experience of receiving more spam through a form than through a public email address</ArticleLink>. Dan reported roughly equal spam from both after filtering, using honeypots and other rules for forms and aliases plus filtering for email. These are individual experiences, not universal measurements.
                </p>
                <p>
                  The practical recommendation: use a form with spam protection as the main option. Add an email address as an alternative if you are comfortable publishing it, preferably a dedicated alias with good spam filtering. Whichever you choose, test it yourself and check that messages do not land in spam. A beautiful contact section is useless if you never see the inquiry.
                </p>
                <h3 className="pt-2 text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">Ask only what helps you reply</h3>
                <p>Start with five fields at most:</p>
                <ul className="list-disc space-y-3 pl-5 marker:text-[#6b8f3d]">
                  <li>Name</li>
                  <li>Email address</li>
                  <li>What do you need help with?</li>
                  <li>What is your ideal timing?</li>
                  <li>An optional budget range, if you use it to qualify projects</li>
                </ul>
                <p>
                  Do not request a full brief before the first conversation. The form&apos;s job is to start a useful exchange, not to make the prospect complete your entire intake process. After submission, show a clear confirmation and say when they can expect a reply.
                </p>
              </ArticleSection>

              <ArticleSection id="sharing" title="5. Put your website everywhere a client makes a decision">
                <p>
                  Publishing is not the final step. Use the same link at each point where someone might want more evidence:
                </p>
                <ul className="list-disc space-y-3 pl-5 marker:text-[#6b8f3d]">
                  <li><strong className="font-semibold text-[#173f35]">Email signature:</strong> use descriptive text such as Selected design work, not a mysterious bare URL.</li>
                  <li><strong className="font-semibold text-[#173f35]">Proposals:</strong> link directly to the page after your approach or relevant experience, so the proof supports the pitch.</li>
                  <li><strong className="font-semibold text-[#173f35]">Marketplace profile:</strong> add it wherever external portfolio links are allowed, and follow the platform&apos;s contact and payment rules.</li>
                  <li><strong className="font-semibold text-[#173f35]">Social profiles:</strong> make it the main destination rather than sending visitors through another list of links.</li>
                </ul>
                <p>
                  When you share a specific proposal or profile, make sure the first project on your site matches that audience. Reordering three examples is a smaller and more useful update than rebuilding the whole page for every lead.
                </p>
              </ArticleSection>

              <ArticleSection id="checklist" title="6. Your one-page launch checklist">
                <p>Open your page on a phone and answer each question without scrolling back and forth:</p>
                <ul className="space-y-3">
                  {[
                    "Can a stranger tell what I do and who I help within the first screen?",
                    "Does the headline name a real result without an unsupported promise?",
                    "Do all three projects match the work I want to win now?",
                    "Does every project have a two-line caption explaining my contribution?",
                    "Is there one specific, permission-approved testimonial after the work?",
                    "Does the contact button jump to a tested form or another working contact option?",
                    "Have I added the final URL to my signature, proposals, and marketplace profile?",
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-1.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e3f4cf] text-[#4b6b2d]">
                        <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p>
                  If every answer is yes, publish. You can add case studies, articles, and more services later, when they answer a real client question. The first version only needs to make your offer clear, your work credible, and your next step obvious.
                </p>
              </ArticleSection>
            </div>

            <aside className="mt-14 overflow-hidden rounded-[28px] bg-[#d8ff8d] p-7 sm:p-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#55732f]">Build the smallest useful version</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.04em]">Turn this outline into your own one-page site.</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#496238]">
                GetPersonalBrand gives you portfolio and contact blocks in one visual editor. <Link href="/" className="font-bold underline decoration-[#496238]/40 underline-offset-4 hover:decoration-[#173f35]">See how the personal website builder works</Link>, then build your one-page site free and turn on the contact form.
              </p>
              <Link href="/register" className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]">
                Build your free freelancer website
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </article>
      </main>
      <MarketingFooter />
    </div>
  )
}
