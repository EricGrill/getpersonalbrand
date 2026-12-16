import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/digital-business-card-vs-website"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Digital business card vs website: what should your QR code open?"
const description =
  "Digital business card vs website: compare cost, contact saving, ownership, cancellation, static and dynamic QR codes, and a hybrid card for your free site."

export const metadata: Metadata = {
  title: { absolute: "Digital Business Card vs Website: Which Do You Need?" },
  description,
  keywords: [
    "digital business card vs website",
    "digital business card app",
    "QR code for personal website",
    "static vs dynamic QR code",
    "free digital business card",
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
    title: "Digital Business Card vs Website: Which Do You Need?",
    description,
    images: ["/share-card.png"],
  },
}

const sourceLinkClass = "font-bold text-[#315f4f] underline decoration-[#315f4f]/30 underline-offset-4 transition hover:text-[#173f35] hover:decoration-[#173f35]"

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

export default function DigitalBusinessCardVsWebsitePage() {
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
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            A fair comparison for anyone deciding between a card app subscription and a free personal website with a printable QR code.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <time dateTime="2026-12-16">Published December 16, 2026</time>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              You probably do not need both. Start with a website and a static QR code, then add a card app only for a workflow your site cannot handle.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              A personal website is better for telling your full story, showing work, and keeping a public address you control. A digital business card app is better for quick contact saving, two-way lead capture, NFC accessories, offline sharing, and team administration.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              The practical middle ground is a printed card with a static QR code pointing to your site. You keep the familiar handoff without making a paid QR redirect part of the chain.
            </p>
          </div>
        </section>

        <ArticleSection id="what-each-option-is" title="What each option actually is">
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Digital business card app</h3>
              <p className="mt-4 text-base leading-7">
                A hosted contact profile plus tools for sharing and managing relationships. Depending on the plan, it may include a downloadable contact card, wallet passes, QR sharing, lead forms, contact scanning, CRM connections, and NFC products.
              </p>
            </div>
            <div className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Personal website</h3>
              <p className="mt-4 text-base leading-7">
                A public page or collection of pages with your biography, contact details, links, work samples, services, and anything else a new contact should understand. A <Link href="/" className={sourceLinkClass}>free GetPersonalBrand site</Link> can combine those basics on one page.
              </p>
            </div>
            <div className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">QR code</h3>
              <p className="mt-4 text-base leading-7">
                A scannable way to open a destination, not a destination by itself. The important choice is whether the pattern contains your site address directly or contains a vendor redirect that forwards people there.
              </p>
            </div>
          </div>
          <p>
            This is why &quot;QR code or website&quot; is a false choice. The QR code is the bridge. Your website or hosted card is where someone arrives. The real comparison is which destination and sharing tools serve the conversation you want to have next.
          </p>
        </ArticleSection>

        <ArticleSection id="comparison" title="Digital business card vs website: the practical comparison">
          <div className="overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm leading-6">
              <caption className="px-5 py-4 text-left text-base font-extrabold text-[#173f35]">A free or paid card app compared with a free site and static website QR code</caption>
              <thead className="bg-[#eef2e7] text-[#173f35]">
                <tr>
                  <th scope="col" className="px-5 py-3 font-extrabold">Question</th>
                  <th scope="col" className="px-5 py-3 font-extrabold">Digital business card app</th>
                  <th scope="col" className="px-5 py-3 font-extrabold">Website + static QR code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#173f35]/10 text-[#435d53]">
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Cost</th>
                  <td className="px-5 py-4">Free tiers exist. Paid plans add branding, exports, analytics, integrations, or team controls. NFC hardware can cost extra.</td>
                  <td className="px-5 py-4">A free site tier and free static QR generator can cost $0. A custom domain, paid hosting, and printing are separate optional costs.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Save to contacts</th>
                  <td className="px-5 py-4">Usually a core feature, often with a clear Save Contact action and no recipient app install.</td>
                  <td className="px-5 py-4">Possible if your site offers a downloadable vCard (.vcf), but it takes extra setup. Contact links alone do not create an address-book entry.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Updates</th>
                  <td className="px-5 py-4">Edit the hosted profile while keeping its share link. Dynamic QR destinations can also be changed, subject to the provider and plan.</td>
                  <td className="px-5 py-4">Edit the site whenever you like. The printed static code still works while its exact destination URL stays live.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Depth</th>
                  <td className="px-5 py-4">Optimized for identity, contact exchange, and lead capture. Some profiles support many links and rich media.</td>
                  <td className="px-5 py-4">Better suited to a full biography, project context, writing, services, portfolio items, and multiple next steps.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Ownership</th>
                  <td className="px-5 py-4">The provider hosts the profile and sharing infrastructure. Check export options and whether you can use your own domain.</td>
                  <td className="px-5 py-4">You control the page content. A custom domain gives you the most portable address, though a free subdomain still depends on its host.</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">If you cancel</th>
                  <td className="px-5 py-4">Paid features may disappear and a paid hosted card may become inaccessible. Export contacts and check the exact plan terms before cancelling.</td>
                  <td className="px-5 py-4">There is no QR subscription to cancel. The static pattern still encodes your URL, but your site or domain must remain online.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Neither column is universally better. A recruiter who needs your work history and a salesperson collecting 200 leads at a trade show have different requirements. Choose for the next action, not the longest feature list.
          </p>
        </ArticleSection>

        <ArticleSection id="pricing" title="What card apps cost on December 16, 2026">
          <p>
            These official price snapshots show why &quot;digital cards require a subscription&quot; is too broad. Prices are in USD, exclude tax and temporary discounts, and use the billing terms stated by each provider. Recheck them before making a purchase.
          </p>
          <div className="mt-8 space-y-5">
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
              <h3 className="text-xl font-extrabold text-[#173f35]">Blinq</h3>
              <p className="mt-3 text-base leading-7">
                Free is $0. Premium is $9.99 billed monthly or $7.33 per month billed annually. Business starts at five cards and costs $6.99 per card monthly or $4.99 per card per month billed annually. Source: <a href="https://support.blinq.me/en/articles/76752-blinq-plans-overview-free-premium-pro-business-enterprise" target="_blank" rel="noreferrer" className={sourceLinkClass}>Blinq plans overview</a>.
              </p>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
              <h3 className="text-xl font-extrabold text-[#173f35]">Uniqode Cards</h3>
              <p className="mt-3 text-base leading-7">
                The first card is free. Team is $6 per user per month on an annual plan, and Business+ has custom pricing. Uniqode says paid Team and Business+ cards remain accessible while the subscription is active. Sources: <a href="https://docs.uniqode.com/en/articles/17048919-plans-and-pricing-for-uniqode-cards" target="_blank" rel="noreferrer" className={sourceLinkClass}>Uniqode plan documentation</a> and its <a href="https://www.uniqode.com/pricing?utm_product=dbc#digital-business-card-solution" target="_blank" rel="noreferrer" className={sourceLinkClass}>digital card pricing FAQ</a>.
              </p>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
              <h3 className="text-xl font-extrabold text-[#173f35]">Mobilo</h3>
              <p className="mt-3 text-base leading-7">
                The personal user license is listed as free for up to five users, with physical products priced separately. A Mobilo-branded card is $4.99 one time, custom Classic is $19.50, and custom Wood is $29.50. The page lists custom Metal at $49.50 in its summary table and $69 in its detailed card list, so confirm that item before ordering. The Team license is $48 per employee per year plus hardware. Source: <a href="https://www.mobilocard.com/pricing-3" target="_blank" rel="noreferrer" className={sourceLinkClass}>Mobilo pricing</a>.
              </p>
            </section>
          </div>
          <aside className="rounded-2xl bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
            <strong className="font-extrabold text-[#173f35]">Compare total workflow cost:</strong> a free card app may be enough, while a paid plan can be good value if it replaces manual data entry or supports a whole team. A website is not automatically free in every configuration either. Include domain, hosting, print, and the time you spend maintaining it.
          </aside>
        </ArticleSection>

        <ArticleSection id="static-vs-dynamic" title="Static vs dynamic QR codes, especially when a subscription ends">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#eef2e7] p-6 sm:p-7">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Static QR code</h3>
              <p className="mt-4 text-base leading-7">
                The destination is encoded directly in the squares. It does not need a redirect service and the pattern does not expire. You cannot change the encoded URL after printing, and the code itself does not provide scan analytics.
              </p>
            </div>
            <div className="rounded-3xl bg-[#eef2e7] p-6 sm:p-7">
              <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Dynamic QR code</h3>
              <p className="mt-4 text-base leading-7">
                The pattern contains a provider-managed redirect. That lets you change the final destination and usually enables scan reporting. It also adds a dependency on that provider, its scan limits, and your plan.
              </p>
            </div>
          </div>
          <p>
            A QR image does not suddenly become unreadable when a subscription lapses. What can break is the redirect behind a dynamic code. QRCG by Bitly provides a precise example: after cancellation, its dynamic codes keep working through the paid period and another 30 days, then redirect to a service page instead of the original destination. Its static codes are unaffected. See the <a href="https://support.qr-code-generator.com/hc/en-us/articles/7665399659277-How-do-I-cancel-my-QRCG-by-Bitly-subscription" target="_blank" rel="noreferrer" className={sourceLinkClass}>official cancellation policy</a>.
          </p>
          <p>
            Uniqode states similarly that its dynamic codes become inactive after a trial or cancellation, while static codes continue working. The lesson is not that dynamic codes are bad. They are useful for changeable campaigns and centralized reporting. The lesson is to avoid paying forever for a redirect when a stable personal URL would do the same job. Read the <a href="https://www.uniqode.com/pricing" target="_blank" rel="noreferrer" className={sourceLinkClass}>Uniqode QR pricing FAQ</a> and the <a href="https://www.qr-code-generator.com/blog/free-qr-code-generator-no-expiration/" target="_blank" rel="noreferrer" className={sourceLinkClass}>QRCG static code explanation</a>.
          </p>
        </ArticleSection>

        <ArticleSection id="when-an-app-wins" title="When a digital business card app is worth paying for">
          <ul className="mt-6 space-y-4">
            <li className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5">
              <Check className="mt-1.5 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="font-extrabold text-[#173f35]">Fast address-book saving:</strong> a prominent Save Contact flow reduces typing. Blinq, for example, documents saving a card directly to iOS or Android contacts without a recipient app install in its <a href="https://support.blinq.me/en/articles/68044-saving-a-blinq-card-to-your-mobile-contacts" target="_blank" rel="noreferrer" className={sourceLinkClass}>contact-saving guide</a>.</span>
            </li>
            <li className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5">
              <Check className="mt-1.5 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="font-extrabold text-[#173f35]">Lead capture and follow-up:</strong> two-way forms, contact organization, exports, and CRM sync matter when you collect many leads rather than simply share your own details.</span>
            </li>
            <li className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5">
              <Check className="mt-1.5 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="font-extrabold text-[#173f35]">NFC and weak-signal events:</strong> a wallet pass, stored QR image, offline sharing mode, or tap accessory can make the handoff easier. NFC is only a transport method, so test whether the recipient still needs a connection to open the resulting profile.</span>
            </li>
            <li className="flex gap-3 rounded-2xl border border-[#173f35]/10 bg-white p-5">
              <Check className="mt-1.5 size-5 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="font-extrabold text-[#173f35]">Team controls:</strong> templates, locked fields, user permissions, bulk provisioning, and organization-level analytics can justify a business plan when one person administers many profiles.</span>
            </li>
          </ul>
          <p>
            If your main goal is simply to let someone learn about you after a conversation, those features may be more than you need. A clear name, short bio, contact action, and two strong work samples on a fast mobile page can be enough.
          </p>
        </ArticleSection>

        <ArticleSection id="hybrid" title="The hybrid: print a static QR code for your website">
          <ol className="mt-8 list-none space-y-5 pl-0">
            {[
              ["Publish the destination first", "Build one page with your name, current role, short introduction, best work, and a clear contact action. Check it in a logged-out mobile browser."],
              ["Keep the URL stable", "Choose an address you expect to keep. A custom domain is the most portable option. If you use a free subdomain, avoid changing it after printing."],
              ["Generate a static URL code", "Enter the final https URL in a generator that explicitly labels the code static. Do not choose a dynamic code merely because the design controls look better."],
              ["Print a useful instruction", "Add your name, the plain-text URL, and a short phrase such as Scan for my portfolio and contact details. The written URL is a backup when a camera fails."],
              ["Test the real artifact", "Scan a printed proof with more than one phone. Check contrast, quiet space around the code, reading distance, and the final page. Then scan it again after any site migration."],
            ].map(([stepTitle, stepText], index) => (
              <li key={stepTitle} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">{index + 1}</span>
                  <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{stepTitle}</h3>
                </div>
                <p className="mt-4 text-base leading-7 text-[#435d53]">{stepText}</p>
              </li>
            ))}
          </ol>
          <p>
            Keep a digital copy of the same code on your phone for screenshares and email signatures. If you also use a card app, its profile can link to your website. The two tools do not have to compete for the same job.
          </p>
        </ArticleSection>

        <ArticleSection id="measure-scans" title="How to measure visits from a static QR code">
          <p>
            A static QR code cannot tell you that it was scanned. Your website can measure the visit that follows, provided your analytics records campaign parameters. Add UTM tags before generating the code so visits from the printed card are distinguishable from ordinary direct traffic.
          </p>
          <div className="overflow-x-auto rounded-2xl bg-[#173f35] p-5 text-sm leading-7 text-[#eef2e7]">
            <code>https://yourdomain.com/?utm_source=paper_card&amp;utm_medium=qr&amp;utm_campaign=networking</code>
          </div>
          <ul className="list-disc space-y-3 pl-6 marker:text-[#55732f]">
            <li><strong className="font-extrabold text-[#173f35]">utm_source</strong> names the object or placement, such as paper_card.</li>
            <li><strong className="font-extrabold text-[#173f35]">utm_medium</strong> identifies the channel, here qr.</li>
            <li><strong className="font-extrabold text-[#173f35]">utm_campaign</strong> groups the effort, such as networking.</li>
            <li>Add <strong className="font-extrabold text-[#173f35]">utm_content</strong> when you need separate codes for an event, card version, or location. Keep names lowercase and consistent.</li>
          </ul>
          <p>
            Generate the static code from the complete tagged URL, then test that the page loads and the visit appears under the expected campaign. <a href="https://ga-dev-tools.google/ga4/campaign-url-builder/" target="_blank" rel="noreferrer" className={sourceLinkClass}>Google&apos;s Campaign URL Builder</a> is one way to check the parameter format. If your site analytics does not report UTMs, use an analytics tool that does or compare a dedicated landing-page URL instead.
          </p>
          <p>
            Review referrer reports too, but do not expect every QR visit to have a useful referrer. Camera and wallet apps often open a browser without passing one, so the visit may look direct. Referrers are more useful for links clicked from another website, while UTMs do the reliable labeling for your printed code. Counts still represent measured visits, not exact human conversations: test scans, repeat visits, and analytics blocking can affect them.
          </p>
        </ArticleSection>

        <ArticleSection id="decision" title="A simple decision rule">
          <div className="rounded-3xl bg-[#eef2e7] p-6 sm:p-8">
            <ul className="space-y-4 text-base leading-7">
              <li><strong className="font-extrabold text-[#173f35]">Choose a free site + static QR code</strong> if you want a portfolio, a fuller story, a stable public address, and no QR subscription.</li>
              <li><strong className="font-extrabold text-[#173f35]">Choose a card app</strong> if quick contact saving, lead capture, offline tools, NFC, CRM sync, or team management is central to your work.</li>
              <li><strong className="font-extrabold text-[#173f35]">Use both deliberately</strong> if the app handles the exchange and your website provides the evidence, context, and next step.</li>
            </ul>
          </div>
          <p>
            Before paying, test the free version with someone who is not technical. Watch whether they can save your details, understand what you do, and take the next step. That small test tells you more than a feature matrix written by either kind of vendor.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Make your next introduction lead somewhere you own.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Create a free personal website with your bio, links, portfolio, and contact details, then put its static QR code on your card.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Build your free personal website
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
