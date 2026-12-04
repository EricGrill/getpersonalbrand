import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

const articlePath = "/blog/linktree-alternatives-with-portfolio"
const articleUrl = `https://getpersonalbrand.com${articlePath}`

export const metadata: Metadata = {
  title: { absolute: "Linktree Alternatives With a Portfolio: 5 Tools Compared" },
  description:
    "Compare Linktree alternatives with portfolio features by the job you need done. See verified features, prices, free plans, and how to move your bio link.",
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title: "Linktree Alternatives With a Portfolio: 5 Tools Compared",
    description:
      "Choose by job: links only, links and an about page, or a complete one-page portfolio site. Features and prices checked on official sites.",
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
    title: "Linktree Alternatives With a Portfolio: 5 Tools Compared",
    description: "Compare five alternatives by job, features, free plans, and current pricing.",
    images: ["/share-card.png"],
  },
}

const jobs = [
  {
    number: "01",
    title: "Organize my links",
    description: "Your work already lives on YouTube, Behance, GitHub, or another platform. You just need a clean front door.",
    fit: "Best fit: a focused link page such as LittleLink.",
  },
  {
    number: "02",
    title: "Introduce who I am",
    description: "Visitors need your bio, services, achievements, or partnership details before they click through to your work.",
    fit: "Best fit: a richer profile or media kit such as Beacons.",
  },
  {
    number: "03",
    title: "Show my work in context",
    description: "Project images, project stories, your background, and a way to contact you should all work together on one site.",
    fit: "Best fit: a one-page portfolio builder such as Carrd, POTOFU, Jingle Bio, or GetPersonalBrand.",
  },
]

const migrationSteps = [
  {
    title: "Build the replacement before touching your bio",
    text: "Copy your important links, write the about section, and add a small selection of your strongest projects. A focused portfolio is easier to scan than an archive of everything you have made.",
  },
  {
    title: "Publish and test the new address",
    text: "Open the published site on a phone and in a private browser window. Check every link, project image, and contact form. Do not change your social profiles yet.",
  },
  {
    title: "Update each social bio, then test from the profile",
    text: "Replace the old link with the new address on every social account you use. Save each profile, then follow the link as a visitor would. Check both the page that loads and the address in the browser.",
  },
  {
    title: "Keep the old page available during the transition",
    text: "Other profiles, old posts, and saved links may still point to it. If your old tool allows it, put your new site at the top of that page with a clear label such as “See my portfolio and full site.”",
  },
  {
    title: "Retire the old page only after the dust settles",
    text: "Once every bio you control points to the new site and the new site has worked reliably for a while, decide whether the old page still earns its place. Do not delete it before those checks.",
  },
]

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4 transition hover:text-[#173f35] hover:decoration-[#6b8f3d]"
    >
      {children}
      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
    </a>
  )
}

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

export default function LinktreeAlternativesWithPortfolioPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "Which Linktree alternative with a portfolio fits your work?",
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
            Which Linktree alternative with a portfolio fits your work?
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            A link list gets someone to your work. A portfolio helps them understand it. If you need both, the right choice depends on whether you want a better list of links, a richer profile, or a complete one-page site.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 4, 2026</span>
            <span>Features and prices checked December 4, 2026</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Start with the job, not the tool count.
            </h2>
            <ul className="mt-6 space-y-4 text-base leading-7 text-white/75">
              <li><strong className="text-white">For links only:</strong> LittleLink is a self-hosted option for someone comfortable editing HTML and arranging hosting.</li>
              <li><strong className="text-white">For links, an introduction, and brand deals:</strong> Beacons combines a link page, media kit, contact form, and optional storefront.</li>
              <li><strong className="text-white">For a portfolio on the same site:</strong> Carrd offers flexible one-page design, POTOFU focuses on creator profiles and posts, Jingle Bio uses modular personal-site sections, and <Link href="/" className="font-semibold text-[#d8ff8d] underline underline-offset-4">GetPersonalBrand</Link> combines links, an about page, projects, contact, and analytics.</li>
            </ul>
          </div>
          <aside className="mt-6 rounded-2xl border border-[#173f35]/10 bg-white p-5 text-sm leading-6 text-[#527263]">
            <strong className="font-extrabold text-[#173f35]">Disclosure:</strong> GetPersonalBrand publishes this guide and is included in the comparison. This is a documentation-based review, not a claim that we tested every product hands-on. Competitor statements below link to official vendor pages checked on December 4, 2026.
          </aside>
        </section>

        <ArticleSection id="three-jobs" title="Three jobs a Linktree alternative might need to do">
          <p>
            “Linktree alternative” describes a starting point, not a destination. Two people can use the same phrase while looking for very different products. Decide which of these jobs you actually need before comparing templates.
          </p>
          <div className="grid gap-4 pt-3 md:grid-cols-3">
            {jobs.map((job) => (
              <section key={job.number} className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
                <span className="text-xs font-black tracking-[0.15em] text-[#6b8f3d]">{job.number}</span>
                <h3 className="mt-5 text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">{job.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#62766d]">{job.description}</p>
                <p className="mt-5 border-t border-[#173f35]/10 pt-4 text-sm font-semibold leading-6 text-[#365f50]">{job.fit}</p>
              </section>
            ))}
          </div>
          <p>
            If your projects already live elsewhere, a simple link page may be enough. If a potential client has to piece together your identity and abilities from five platforms, an about section is the missing piece. If they need to see and understand your work before contacting you, choose the full portfolio site.
          </p>
        </ArticleSection>

        <section id="comparison" className="scroll-mt-8 border-t border-[#173f35]/10 py-12 sm:py-16">
          <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
            Linktree alternative with portfolio: comparison at a glance
          </h2>
          <p className="mt-6 max-w-3xl text-[17px] leading-8 text-[#435d53]">
            Every cell reflects the official sources linked in the tool name or in the detailed notes below, checked on December 4, 2026. “Not listed” means the checked source did not document the feature. It is not proof that no workaround exists. Prices are in USD unless noted, and domain, payment-processing, or hosting costs may be separate.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white" tabIndex={0} role="region" aria-label="Scrollable tool comparison">
            <table className="w-full min-w-[1120px] border-collapse">
              <caption className="px-4 py-4 text-left text-sm text-[#62766d]">
                Feature and price comparison, verified from official pages on December 4, 2026
              </caption>
              <thead className="bg-[#eef2e7]">
                <tr>
                  <th scope="col" className={tableHeader}>Tool</th>
                  <th scope="col" className={tableHeader}>About section</th>
                  <th scope="col" className={tableHeader}>Portfolio images</th>
                  <th scope="col" className={tableHeader}>Contact form</th>
                  <th scope="col" className={tableHeader}>Custom domain</th>
                  <th scope="col" className={tableHeader}>Analytics</th>
                  <th scope="col" className={tableHeader}>Free plan</th>
                  <th scope="col" className={tableHeader}>Paid starting price</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className={`${tableCell} font-bold text-[#173f35]`}><SourceLink href="https://github.com/sethcottle/littlelink">LittleLink</SourceLink></th>
                  <td className={tableCell}>Build it in HTML</td>
                  <td className={tableCell}>Build it in HTML</td>
                  <td className={tableCell}>No form component documented</td>
                  <td className={tableCell}>Your hosting choice</td>
                  <td className={tableCell}>Add Fathom</td>
                  <td className={tableCell}>Open source</td>
                  <td className={tableCell}>No paid software plan; hosting varies</td>
                </tr>
                <tr>
                  <th scope="row" className={`${tableCell} font-bold text-[#173f35]`}><SourceLink href="https://beacons.ai/i/pricing">Beacons</SourceLink></th>
                  <td className={tableCell}>Media kit and subpages</td>
                  <td className={tableCell}>Image grids and case studies</td>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>Creator and above</td>
                  <td className={tableCell}>Yes, including Free</td>
                  <td className={tableCell}>Yes, $0/month</td>
                  <td className={tableCell}>Creator: $10/month monthly</td>
                </tr>
                <tr>
                  <th scope="row" className={`${tableCell} font-bold text-[#173f35]`}><SourceLink href="https://potofu.me/help">POTOFU</SourceLink></th>
                  <td className={tableCell}>Creator profile</td>
                  <td className={tableCell}>Yes; 30 posts on Free</td>
                  <td className={tableCell}>No form documented; contact email</td>
                  <td className={tableCell}>No</td>
                  <td className={tableCell}>Pro analytics; unlockable free Footprints</td>
                  <td className={tableCell}>Yes, with ads</td>
                  <td className={tableCell}>Pro: JPY 300/month, tax included</td>
                </tr>
                <tr>
                  <th scope="row" className={`${tableCell} font-bold text-[#173f35]`}><SourceLink href="https://carrd.co/pro">Carrd</SourceLink></th>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>Lightbox image galleries</td>
                  <td className={tableCell}>Pro</td>
                  <td className={tableCell}>Pro</td>
                  <td className={tableCell}>Pro; native or third party</td>
                  <td className={tableCell}>Yes, up to 3 sites</td>
                  <td className={tableCell}>Pro from $19/year</td>
                </tr>
                <tr>
                  <th scope="row" className={`${tableCell} font-bold text-[#173f35]`}><SourceLink href="https://jingle.bio/">Jingle Bio</SourceLink></th>
                  <td className={tableCell}>Profile sections</td>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>Not listed on checked page</td>
                  <td className={tableCell}>Melody and above</td>
                  <td className={tableCell}>Yes, including Free</td>
                  <td className={tableCell}>Yes; 300 visits/month</td>
                  <td className={tableCell}>Melody: $3/month</td>
                </tr>
                <tr className="bg-[#f5f9ed]">
                  <th scope="row" className={`${tableCell} font-bold text-[#173f35]`}><Link href="/" className="underline decoration-[#6b8f3d]/40 underline-offset-4">GetPersonalBrand</Link></th>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>Project grid with descriptions and links</td>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>Views, visitors, clicks, referrers, and devices</td>
                  <td className={tableCell}>Yes</td>
                  <td className={tableCell}>$0 to build and publish</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <ArticleSection id="links-only" title="For links only: LittleLink keeps the stack small">
          <p>
            <SourceLink href="https://littlelink.io/">LittleLink</SourceLink> is an open-source, self-hosted alternative with more than 100 branded button styles. Its <SourceLink href="https://github.com/sethcottle/littlelink">project documentation</SourceLink> describes basic HTML editing and deployment through several hosting providers. The software uses the MIT license.
          </p>
          <p>
            Choose it when a list of destinations is the whole job and you want control over the files. You can build other sections yourself, but there is no hosted portfolio workflow in the core project. Hosting, a domain, analytics, and any contact form are yours to arrange. The documentation recommends Fathom for analytics rather than including a native dashboard.
          </p>
        </ArticleSection>

        <ArticleSection id="about" title="For links plus an about section: Beacons is built around the creator business">
          <p>
            <SourceLink href="https://beacons.ai/i/app-pages/link-in-bio">Beacons</SourceLink> supports image grids, videos, social feeds, signup forms, and products on a link-in-bio page. Its media kit adds past projects, case studies, featured content, and a contact form. That makes it a practical fit when “about me” really means “why a brand should work with me.”
          </p>
          <p>
            The <SourceLink href="https://beacons.ai/i/pricing">pricing page</SourceLink> lists a Free plan at $0/month with a customizable link in bio, daily-updating media kit, real-time analytics, and unlimited digital products. Creator costs $10/month billed monthly or $8.33/month billed annually, and adds custom domains for link-in-bio and store URLs. Free and Creator have a 9% Beacons seller fee; payment-processing fees may still apply.
          </p>
          <p>
            Choose Beacons if audience growth, partnerships, and selling belong on the same page. If you only need a quiet portfolio, the store and audience tools may be more than you need.
          </p>
        </ArticleSection>

        <ArticleSection id="full-site" title="For a one-page site with a portfolio: four distinct approaches">
          <h3 className="pt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">POTOFU: a creator profile that can gather your work</h3>
          <p>
            <SourceLink href="https://potofu.me/help">POTOFU</SourceLink> combines a profile, link list, and portfolio. Its March 2026 <SourceLink href="https://potofu.me/news">service update</SourceLink> added direct work uploads, with up to 30 posts on Free and unlimited posts on Pro. Free profile pages include ads. Pro costs JPY 300/month including tax and adds access analytics, ad removal, and other customization features.
          </p>
          <p>
            POTOFU is a focused option for creators who want a profile and a stream of work. The help center says custom domains are not offered. It documents a public contact email rather than a contact form, so check that your preferred inquiry workflow is covered.
          </p>

          <h3 className="pt-6 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Carrd: flexible one-page design and portfolio galleries</h3>
          <p>
            <SourceLink href="https://carrd.co/build">Carrd</SourceLink> has portfolio starting points for photos, art, graphics, and other visual work, including lightbox-style galleries. Its profile templates cover the introduction, while sectioned designs can make a one-page site feel like several pages.
          </p>
          <p>
            Carrd&apos;s free tier supports up to three sites with core features. <SourceLink href="https://carrd.co/pro">Carrd Pro</SourceLink> starts at $19/year and adds custom domains, contact forms, and native or third-party analytics. Choose it when arranging the visual page yourself is a priority and a one-page structure fits your content.
          </p>

          <h3 className="pt-6 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">Jingle Bio: a modular personal-brand page</h3>
          <p>
            <SourceLink href="https://jingle.bio/">Jingle Bio</SourceLink> presents itself as a portfolio website for digital creatives. Its page shows space for work experience, links, and personal creations, with analytics and custom themes. The free Hum plan includes one bio page, 300 visits/month, unlimited links, and analytics.
          </p>
          <p>
            The Melody plan costs $3/month, raises the limit to 2,000 visits/month, and adds a custom domain. Harmony and Crescendo add higher limits and more pages. Choose it if a modular profile matches how you want to present yourself. A contact form was not listed on the checked page, and the visit limits are worth including in your decision.
          </p>

          <h3 className="pt-6 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">GetPersonalBrand: links, story, projects, and inquiries in one editor</h3>
          <p>
            <Link href="/" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">GetPersonalBrand</Link> is designed for the specific combination in this guide. Add a profile hero, a longer about section, links, portfolio projects, and contact details as separate blocks. Each portfolio project can have an image, description, and outbound link. The contact block can include a form, email address, and calendar link.
          </p>
          <p>
            Publishing a site is free. The analytics dashboard covers page views, unique visitors, link clicks, referrers, and devices. You can share a GetPersonalBrand address or connect a custom domain.
          </p>
          <div className="rounded-2xl border border-[#173f35]/10 bg-[#eef2e7] p-6">
            <h4 className="font-extrabold text-[#173f35]">Where GetPersonalBrand does not fit</h4>
            <p className="mt-2 text-base leading-7 text-[#435d53]">
              It does not include a storefront, checkout, or payment processing. A seller whose main goal is taking orders should use a storefront tool such as Beacons or a dedicated commerce platform. GetPersonalBrand is a one-page personal site, not a multi-page publication, client-proofing system, or store.
            </p>
          </div>
          <div className="pt-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
            >
              Start a free GetPersonalBrand site
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </ArticleSection>

        <ArticleSection id="move" title="How to move without breaking the link already in your bio">
          <p>
            The safe order is publish first, switch second, retire last. Your old link should keep working until every profile you control successfully points to the new one.
          </p>
          <ol className="mt-8 space-y-6">
            {migrationSteps.map((step, index) => (
              <li key={step.title} className="flex gap-4 sm:gap-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold leading-7 text-[#173f35]">{step.title}</h3>
                  <p className="mt-2 text-base leading-7 text-[#435d53]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <aside className="mt-8 rounded-2xl bg-[#fff5df] p-6 text-base leading-7 text-[#685845]">
            <strong className="font-extrabold text-[#473b2d]">Already using your own domain?</strong> Connect it to the new provider and follow that provider&apos;s DNS instructions. Preserve unrelated records, especially email records, and allow time for DNS changes to propagate. Test the domain and HTTPS before removing the old setup.
          </aside>
        </ArticleSection>

        <ArticleSection id="decision" title="A simple way to decide">
          <ul className="list-disc space-y-3 pl-6 marker:text-[#6b8f3d]">
            <li>If your work is already organized elsewhere and you like self-hosting, start with LittleLink.</li>
            <li>If your page needs to pitch partnerships or sell to your audience, look at Beacons.</li>
            <li>If you want a creator profile with direct work posts and do not need a custom domain, consider POTOFU.</li>
            <li>If you want flexible one-page visual design and lightbox galleries, consider Carrd.</li>
            <li>If you prefer modular personal-brand sections and its visit limits work for you, consider Jingle Bio.</li>
            <li>If you want links, your story, selected projects, contact, and analytics without assembling separate tools, start with GetPersonalBrand.</li>
          </ul>
          <p>
            The right choice is the smallest tool that does the whole job you have now, with a reasonable path to what you need next.
          </p>
        </ArticleSection>

        <ArticleSection id="sources" title="Method and official sources">
          <p>
            I checked the following first-party pages on December 4, 2026. Prices can change, and annual billing, promotions, usage limits, taxes, and transaction fees can alter the total. Confirm the plan that matters to you before buying. GetPersonalBrand features were checked against the live product description and product implementation.
          </p>
          <ul className="list-disc space-y-3 pl-6 marker:text-[#6b8f3d]">
            <li>LittleLink: <SourceLink href="https://littlelink.io/">official site</SourceLink>, <SourceLink href="https://github.com/sethcottle/littlelink">project documentation</SourceLink>, and <SourceLink href="https://raw.githubusercontent.com/sethcottle/littlelink/main/LICENSE.md">MIT license</SourceLink>.</li>
            <li>Beacons: <SourceLink href="https://beacons.ai/i/app-pages/link-in-bio">Link in Bio features</SourceLink> and <SourceLink href="https://beacons.ai/i/pricing">pricing</SourceLink>.</li>
            <li>POTOFU: <SourceLink href="https://potofu.me/help">help center</SourceLink> and <SourceLink href="https://potofu.me/news">March 2026 service update</SourceLink>.</li>
            <li>Carrd: <SourceLink href="https://carrd.co/build">site types and portfolio templates</SourceLink> and <SourceLink href="https://carrd.co/pro">Pro features and pricing</SourceLink>.</li>
            <li>Jingle Bio: <SourceLink href="https://jingle.bio/">features and plan comparison</SourceLink>.</li>
            <li>GetPersonalBrand: <Link href="/" className="font-semibold text-[#365f50] underline underline-offset-4">product overview</Link>.</li>
          </ul>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Give your work more than a link.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Bring your links, story, best projects, and contact details together on one free personal site.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Build your free site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
