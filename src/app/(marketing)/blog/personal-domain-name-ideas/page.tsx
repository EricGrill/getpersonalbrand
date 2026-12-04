import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

const articlePath = "/blog/personal-domain-name-ideas"
const articleUrl = `https://getpersonalbrand.com${articlePath}`

export const metadata: Metadata = {
  title: { absolute: "YourName.com Is Taken: 9 Personal Domain Name Ideas" },
  description:
    "Try nine personal domain name ideas when yourname.com is taken. Compare extensions, test your choice, and publish before you buy a domain.",
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title: "YourName.com Is Taken: 9 Personal Domain Name Ideas",
    description:
      "Nine ways to create a personal domain that is clear, memorable, and ready to grow with you. No domain purchase is required to start publishing.",
    publishedTime: "2026-12-04T00:00:00.000Z",
    modifiedTime: "2026-12-04T00:00:00.000Z",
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
    title: "YourName.com Is Taken: 9 Personal Domain Name Ideas",
    description:
      "Nine personal domain options, a practical extension guide, and a way to publish today without buying a domain.",
    images: ["/share-card.png"],
  },
}

const domainIdeas = [
  {
    title: "Use your full middle name",
    example: "jordanmarielee.com",
    description:
      "Adding your middle name keeps the address entirely about you. It can be a natural fit when you already use that name professionally.",
    check: "Make sure you are comfortable sharing your full middle name publicly.",
  },
  {
    title: "Add a middle initial",
    example: "jordanmlee.com",
    description:
      "A single initial can separate your name without adding much length. This is useful when the full middle-name version feels too formal or long.",
    check: "Say the initial clearly. Letters such as M and N can sound alike over the phone.",
  },
  {
    title: "Add a word for the work you do",
    example: "jordanleewrites.com",
    description:
      "A specific word such as writes, designs, or coaches tells a new visitor what to expect. It can also make a common name more distinctive.",
    check: "Choose this only if you expect the work to remain part of your identity.",
  },
  {
    title: "Use a broader studio or practice label",
    example: "jordanleestudio.com",
    description:
      "Studio gives your work room to expand beyond one service or job title. Practice can suit established professional services, while studio often fits creative work.",
    check: "A broader label is flexible, but it explains less than a specific work word.",
  },
  {
    title: "Use a professional title you actually hold",
    example: "drjordanlee.com",
    description:
      "An earned title can be useful when patients, clients, or students already know you by it. It makes the address recognizable in that context.",
    check: "Use only accurate credentials, and consider whether the title will matter outside your current role.",
  },
  {
    title: "Reuse your established handle",
    example: "madebyjordanlee.com",
    description:
      "If people already find you through the same handle on social platforms, using it as your domain connects those identities. Consistency can matter more than having your exact legal name.",
    check: "Pick a handle you control and expect to keep. Do not add a different spelling just to force a match.",
  },
  {
    title: "Keep your name and try .me",
    example: "jordanlee.me",
    description:
      "The .me extension reads naturally for a personal profile, portfolio, or biography. You keep the name people know while changing only the ending.",
    check: "Include the extension when you say the address, since some listeners may still expect .com.",
  },
  {
    title: "Keep your name and try .co",
    example: "jordanlee.co",
    description:
      "The .co extension is short and familiar in business and startup contexts. It can work for a consultant or independent professional whose personal site supports their work.",
    check: "The missing M makes it easy to mistype as .com, so repeat the full address when sharing it verbally.",
  },
  {
    title: "Keep your name and try .net",
    example: "jordanlee.net",
    description:
      "The .net extension is a longstanding general-purpose alternative. It lets you preserve your name without adding a profession or another word.",
    check: "Compare its renewal cost and availability with the other options rather than assuming it is cheaper or easier to get.",
  },
]

const extensionRows = [
  {
    extension: ".com",
    fit: "A familiar default for almost any personal or professional site.",
    check: "Often the first choice other people guess, which also means your exact name may already be registered.",
  },
  {
    extension: ".me",
    fit: "Personal profiles, portfolios, and sites centered on an individual.",
    check: "Always include the ending when sharing the address aloud or in print.",
  },
  {
    extension: ".co",
    fit: "Independent work, consulting, and a short business-oriented identity.",
    check: "Test whether listeners confuse it with .com.",
  },
  {
    extension: ".net",
    fit: "A general-purpose site when you want to keep the rest of the name unchanged.",
    check: "It does not describe your work, so the name and page title need to provide that context.",
  },
  {
    extension: ".name",
    fit: "An explicitly personal address when the extension is available from your registrar.",
    check: "Some visitors may be less familiar with it. Test recognition and spelling before committing.",
  },
  {
    extension: ".blog",
    fit: "A site whose main purpose is publishing articles or notes.",
    check: "It is less suitable if the site is mainly a portfolio or services page.",
  },
]

const domainTests = [
  {
    title: "The one-listen spelling test",
    text: "Say the full address once to someone, including the extension. Ask them to write or type it without looking. If they miss a letter, swap the extension, or need an explanation, try a simpler option.",
  },
  {
    title: "The future-work test",
    text: "Imagine changing employers, moving, or adding a different service. A name-based address can travel with you. A domain tied to one employer, job title, or narrow service may not.",
  },
  {
    title: "The small-screen test",
    text: "Type the candidate on your phone and look at it in a text message. Long strings, repeated letters, hyphens, and numbers create more chances for mistakes. Read the combined words carefully for unintended meanings too.",
  },
  {
    title: "The consistency test",
    text: "Check whether the name matches the identity you already use on professional profiles and social accounts. You do not need every handle to match exactly, but visitors should be able to recognize that they have found the same person.",
  },
]

function ArticleSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-[#173f35]/10 py-12 sm:py-16">
      <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
        {title}
      </h2>
      <div className="mt-6 space-y-5 text-[17px] leading-8 text-[#435d53]">{children}</div>
    </section>
  )
}

const tableHeader = "border-b border-[#173f35]/15 px-4 py-4 text-left text-xs font-extrabold uppercase tracking-[0.08em] text-[#527263]"
const tableCell = "border-b border-[#173f35]/10 px-4 py-5 align-top text-sm leading-6 text-[#435d53]"

export default function PersonalDomainNameIdeasPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "YourName.com is taken: 9 personal domain name ideas",
    description: metadata.description,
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
      <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <Link
            href="/"
            className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] transition hover:text-[#173f35]"
          >
            GetPersonalBrand guides
          </Link>
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            YourName.com is taken: 9 personal domain name ideas
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            You do not need to change who you are, add a random string of numbers, or wait to publish. Adjust the name pattern, consider another extension, or start on a free address and connect your domain later.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 4, 2026</span>
            <span>7 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Keep the name recognizable and the address easy to repeat.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              Start with a middle initial, a middle name, a word for your work, or a handle you already use. If the right name is available with a different extension, compare .me, .co, and .net by how they sound and what they cost to renew. Then run the one-listen spelling test before buying.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              No good option available yet? <Link href="/#your-address" className="font-semibold text-[#d8ff8d] underline underline-offset-4">Publish on a free GetPersonalBrand address</Link>. You can connect a domain to the same site later without rebuilding it.
            </p>
          </div>
          <aside className="mt-6 rounded-2xl border border-[#173f35]/10 bg-white p-5 text-sm leading-6 text-[#527263]">
            <strong className="font-extrabold text-[#173f35]">About the examples:</strong> Jordan Lee is an imaginary person, and every address below illustrates a naming pattern. None is a claim that the domain is available, registered, or for sale. Check current availability and terms with a registrar.
          </aside>
        </section>

        <ArticleSection id="domain-ideas" title="9 personal domain name ideas when your .com is taken">
          <p>
            These options begin with the part people already know: your name or established handle. The examples use Jordan Lee so you can see each pattern, not to recommend one address for everyone.
          </p>
          <ol className="mt-8 grid list-none gap-5 pl-0 md:grid-cols-2">
            {domainIdeas.map((idea, index) => (
              <li key={idea.example} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{idea.title}</h3>
                <p className="mt-3 break-all font-mono text-sm font-bold text-[#55732f]">{idea.example}</p>
                <p className="mt-4 text-base leading-7 text-[#435d53]">{idea.description}</p>
                <p className="mt-5 border-t border-[#173f35]/10 pt-4 text-sm leading-6 text-[#62766d]">
                  <strong className="font-extrabold text-[#173f35]">Check:</strong> {idea.check}
                </p>
              </li>
            ))}
          </ol>
        </ArticleSection>

        <ArticleSection id="extensions" title=".com vs. .me, .co, and other extensions">
          <p>
            The extension is part of the address, not a footnote. A familiar ending can reduce explanation, while a more descriptive one can reinforce the kind of site you publish. None replaces the basics of trust: a working site, HTTPS, accurate information, and a clear way to identify or contact you.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white" tabIndex={0} role="region" aria-label="Scrollable domain extension comparison">
            <table className="w-full min-w-[720px] border-collapse">
              <caption className="px-4 py-4 text-left text-sm text-[#62766d]">
                Compare how each extension fits your site and how easily visitors can remember it.
              </caption>
              <thead className="bg-[#eef2e7]">
                <tr>
                  <th scope="col" className={tableHeader}>Extension</th>
                  <th scope="col" className={tableHeader}>Potential fit</th>
                  <th scope="col" className={tableHeader}>What to check</th>
                </tr>
              </thead>
              <tbody>
                {extensionRows.map((row) => (
                  <tr key={row.extension}>
                    <th scope="row" className={`${tableCell} font-mono text-base font-bold text-[#173f35]`}>{row.extension}</th>
                    <td className={tableCell}>{row.fit}</td>
                    <td className={tableCell}>{row.check}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="pt-6 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Compare renewal cost, not just the first-year offer</h3>
          <p>
            Registration and renewal prices vary by extension and registrar. A promotional first year can cost less than later renewals, and a name marked premium can follow different pricing. Before buying, find the regular renewal rate, check for transfer or add-on charges, and compare the total over the number of years you expect to keep the name. This guide intentionally gives no prices because those terms change.
          </p>
          <h3 className="pt-4 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Availability is a snapshot</h3>
          <p>
            A domain can be registered, expire, or change status. Search the exact candidates with a registrar when you are ready to decide, and do not assume an example from any article is still available. You do not need to buy every extension. One clear address that you will use consistently is enough to start.
          </p>
        </ArticleSection>

        <ArticleSection id="tests" title="Four tests before you choose">
          <p>
            A domain can look perfect in a registrar search box and still fail in a conversation. Run these tests with the exact spelling and extension you plan to buy.
          </p>
          <ol className="mt-8 space-y-6">
            {domainTests.map((test, index) => (
              <li key={test.title} className="flex gap-4 sm:gap-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold leading-7 text-[#173f35]">{test.title}</h3>
                  <p className="mt-2 text-base leading-7 text-[#435d53]">{test.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </ArticleSection>

        <ArticleSection id="publish-first" title="You can publish before you buy a domain">
          <p>
            A domain is an address, not the content people come to read. If your first choice is taken, you can still write your introduction, gather your important links, select your best projects, and give people a way to contact you. Waiting for the perfect URL leaves all of that work undone.
          </p>
          <p>
            <Link href="/#your-address" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">GetPersonalBrand gives your site a free address</Link> when you publish. Use that address in your social bio, email signature, or messages while you consider a custom domain. The work you publish is useful before it has a .com.
          </p>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Publish now, connect your domain later</h3>
            <ol className="mt-6 list-decimal space-y-4 pl-6 text-base leading-7 marker:font-bold marker:text-[#55732f]">
              <li>Create your free site and add your bio, links, selected projects, and contact details.</li>
              <li>Publish it and test the free GetPersonalBrand address on your phone and in a private browser window.</li>
              <li>Share that working address instead of waiting for a domain decision.</li>
              <li>When you choose a domain, add it to the same site in Settings and follow the DNS verification instructions.</li>
              <li>After the custom domain works, update the links in your profiles. Your site content stays in the editor; you do not need to rebuild it.</li>
            </ol>
          </div>
          <p>
            Buying a domain can still be worthwhile when you find the right one. It gives you a concise address that is easier to print and repeat. The important distinction is that buying one is optional for publishing today, not a prerequisite.
          </p>
        </ArticleSection>

        <ArticleSection id="decision" title="A simple choice you can make today">
          <ul className="list-disc space-y-3 pl-6 marker:text-[#6b8f3d]">
            <li>Choose a middle name or initial if you want to stay closest to your full name.</li>
            <li>Choose a work word or studio label if the added context helps and will remain accurate.</li>
            <li>Choose your established handle if that is already how your audience finds you.</li>
            <li>Choose another extension if your name is available and the full address passes the spoken test.</li>
            <li>Choose to publish on a free address now if none of the available domains feels right.</li>
          </ul>
          <p>
            The best personal domain is not the cleverest. It is the one people can hear once, type correctly, and still associate with you after your work changes.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Your site does not have to wait for a domain.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Publish your story, links, projects, and contact details on a free GetPersonalBrand address today. Connect your own domain when you find the right one.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Publish on your free address
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
