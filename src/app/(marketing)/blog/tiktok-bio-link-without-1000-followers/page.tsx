import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowRight, Check, X } from "lucide-react"

const articlePath = "/blog/tiktok-bio-link-without-1000-followers"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Can't add a link to your TikTok bio? What works under 1,000 followers"
const description =
  "Why TikTok's website field is missing, what works under 1,000 followers, the Verified Business Account trade-offs, and the plain-text fallback."

export const metadata: Metadata = {
  title: { absolute: "TikTok Bio Link Without 1,000 Followers: What Works (2026)" },
  description,
  keywords: [
    "how to add link to tiktok bio without 1000 followers",
    "TikTok bio link",
    "TikTok website field missing",
    "TikTok Verified Business Account",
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
    title: "TikTok Bio Link Without 1,000 Followers: What Works",
    description,
    images: ["/share-card.png"],
  },
}

const options = [
  {
    name: "Verified Business Account",
    result: "A clickable website link without 1,000 followers",
    bestFor: "A real business that can complete TikTok's verification process",
    tradeoff: "Business documents, regional and age eligibility, and no general music library",
  },
  {
    name: "Instagram or another social profile",
    result: "An extra hop, not a direct website link",
    bestFor: "People who already find and follow you there",
    tradeoff: "Current TikTok guidance no longer supports links that open or sign into other social apps",
  },
  {
    name: "Plain-text address in your bio",
    result: "A readable address people can type into a browser",
    bestFor: "Personal accounts below 1,000 followers",
    tradeoff: "Not tappable, so the address must be short and memorable",
  },
]

const faqs = [
  {
    question: "Can a link-in-bio tool unlock TikTok's website field?",
    answer:
      "No. Linktree, Stan, Buffer, GetPersonalBrand, and other site tools can give you a destination page, but none can change your TikTok account's eligibility. You still need 1,000 followers on a personal account or a Verified Business Account.",
  },
  {
    question: "Does switching to any Business Account unlock the link?",
    answer:
      "Do not rely on that older advice. TikTok's current help specifically gives the website-link feature to Verified Business Accounts. Switching account type without completing verification may leave the field unavailable.",
  },
  {
    question: "Can I paste a URL into my TikTok bio text?",
    answer:
      "Yes, but it appears as plain text rather than a tappable website link. Use a short address that someone can remember and type manually.",
  },
  {
    question: "Should I buy followers to reach 1,000?",
    answer:
      "No. Purchased followers do not make the destination page more useful and can put the account at risk. Use the plain-text fallback while you build a real audience, or verify a genuine business.",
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

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="font-semibold text-[#365f50] underline decoration-[#9fcb52] decoration-2 underline-offset-4">
      {children}
    </a>
  )
}

export default function TikTokBioLinkGuidePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: title,
        description,
        datePublished: "2026-12-16",
        dateModified: "2026-12-16",
        mainEntityOfPage: articleUrl,
        author: { "@type": "Organization", name: "GetPersonalBrand" },
        publisher: { "@type": "Organization", name: "GetPersonalBrand" },
        image: "https://getpersonalbrand.com/share-card.png",
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <Link href="/" className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] transition hover:text-[#173f35]">
            GetPersonalBrand guides
          </Link>
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            The honest answer for anyone searching how to add a link to a TikTok bio without 1,000 followers, including the business-verification catch and what to do if you are not a business.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published and checked December 16, 2026</span>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Under 1,000 followers, a personal TikTok account cannot add a clickable website link.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              TikTok&apos;s current rule allows a profile website link for General TikTok Accounts with at least 1,000 followers and for Verified Business Accounts. A third-party link page cannot unlock the field. If you cannot verify a real business, put a short, plain-text address in your bio until you reach 1,000 followers.
            </p>
          </div>
        </section>

        <ArticleSection id="current-rule" title="The current rule, and where sources disagree">
          <p>
            <SourceLink href="https://support.tiktok.com/en/using-tiktok/growing-your-audience/switching-to-a-creator-or-business-account">TikTok&apos;s account-type guide</SourceLink> says General TikTok Accounts, also called Personal Accounts, need at least 1,000 followers. Its <SourceLink href="https://support.tiktok.com/en/getting-started/setting-up-your-profile/adding-a-website-to-your-profile">profile-link guide</SourceLink> gives the other route to a Verified Business Account. Feature availability can still vary by market and account.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm leading-6">
              <caption className="px-5 py-4 text-left text-base font-extrabold text-[#173f35]">Who can add a clickable TikTok profile link?</caption>
              <thead className="bg-[#eef2e7] text-[#173f35]">
                <tr>
                  <th scope="col" className="px-5 py-3">Account</th>
                  <th scope="col" className="px-5 py-3">Under 1,000 followers</th>
                  <th scope="col" className="px-5 py-3">At least 1,000 followers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#173f35]/10">
                <tr>
                  <th scope="row" className="px-5 py-4 text-[#173f35]">General or Personal Account</th>
                  <td className="px-5 py-4">No clickable website field</td>
                  <td className="px-5 py-4">Yes</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 text-[#173f35]">Verified Business Account</th>
                  <td className="px-5 py-4">Yes, where business verification is available</td>
                  <td className="px-5 py-4">Yes</td>
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 text-[#173f35]">Business Account without verification</th>
                  <td className="px-5 py-4">Do not assume access. Check the field and verification status</td>
                  <td className="px-5 py-4">Check the field and account status</td>
                </tr>
              </tbody>
            </table>
          </div>
          <aside className="rounded-2xl border border-[#9fcb52]/40 bg-[#f0f7df] p-5 text-sm leading-6 text-[#435d53]">
            <strong className="font-extrabold text-[#173f35]">Why the advice conflicts:</strong> <SourceLink href="https://www.shopify.com/blog/how-to-add-link-to-tiktok-bio">Shopify&apos;s 2026 guide</SourceLink> and <SourceLink href="https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio/">Buffer&apos;s guide</SourceLink> require business verification or registration below 1,000 followers. Other current vendor posts still say any Business Account is enough. We follow TikTok&apos;s stricter current wording. Recheck the official guide before publishing or updating this article, because TikTok changes labels and eligibility over time.
          </aside>
        </ArticleSection>

        <ArticleSection id="add-link" title="How to add the link when your account qualifies">
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Open the TikTok mobile app and tap <strong className="text-[#173f35]">Profile</strong>.</li>
            <li>Tap <strong className="text-[#173f35]">Edit profile</strong>.</li>
            <li>Next to <strong className="text-[#173f35]">Links</strong>, tap <strong className="text-[#173f35]">Add</strong>, then follow the website-link steps. Some versions show a <strong className="text-[#173f35]">Website</strong> row instead.</li>
            <li>Enter the complete HTTPS address, save, and return to your public profile.</li>
            <li>Tap the link yourself. Confirm that it opens the intended page without a login or an error.</li>
          </ol>
          <div className="grid gap-6 py-4 sm:grid-cols-2">
            <figure className="rounded-3xl border border-[#173f35]/10 bg-white p-5">
              <Image
                src="/blog/tiktok-bio-link/buffer-tiktok-links-field.png"
                width={828}
                height={1400}
                alt="TikTok Edit profile screen with the Website row highlighted under Business information"
                className="mx-auto max-h-[620px] w-auto rounded-xl border border-[#173f35]/10"
              />
              <figcaption className="mt-4 text-sm leading-6 text-[#62766d]">
                Buffer&apos;s screenshot shows the <strong className="text-[#173f35]">Website</strong> label. TikTok&apos;s current written steps use <strong className="text-[#173f35]">Links &gt; Add</strong> instead. Source: <SourceLink href="https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio/">Buffer</SourceLink>.
              </figcaption>
            </figure>
            <figure className="rounded-3xl border border-[#173f35]/10 bg-white p-5">
              <Image
                src="/blog/tiktok-bio-link/buffer-tiktok-business-verification.png"
                width={783}
                height={1600}
                alt="TikTok Edit profile prompt saying the website feature requires a registered Business Account"
                className="mx-auto max-h-[620px] w-auto rounded-xl border border-[#173f35]/10"
              />
              <figcaption className="mt-4 text-sm leading-6 text-[#62766d]">
                The prompt below 1,000 followers asks for business registration. TikTok now calls this a Verified Business Account. Source: <SourceLink href="https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio/">Buffer</SourceLink>.
              </figcaption>
            </figure>
          </div>
          <p>
            If neither <strong className="text-[#173f35]">Links</strong> nor <strong className="text-[#173f35]">Website</strong> appears, update the app and check your follower count and business-verification status. Do not keep reinstalling a link-in-bio tool. The missing control is on TikTok&apos;s side.
          </p>
        </ArticleSection>

        <ArticleSection id="business-account" title="The business route: useful, but not a casual workaround">
          <p>
            Use this route when the account genuinely promotes a business. In the TikTok app, go to <strong className="text-[#173f35]">Settings and privacy &gt; Account &gt; Business verification</strong> and follow the prompts. TikTok&apos;s <SourceLink href="https://ads.tiktok.com/resources/help/article/about-business-registration">business verification guidance</SourceLink> says acceptable documents and minimum ages vary by jurisdiction, and review may take up to five business days.
          </p>
          <ul className="space-y-4">
            <li className="flex gap-3">
              <X className="mt-1.5 size-5 shrink-0 text-[#8a5a3c]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="text-[#173f35]">Music changes.</strong> Verified Business Accounts can use the Commercial Music Library, but TikTok says they do not have access to the general music library. If trending audio is central to your content, this is a real cost.</span>
            </li>
            <li className="flex gap-3">
              <X className="mt-1.5 size-5 shrink-0 text-[#8a5a3c]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="text-[#173f35]">Switching back has a cost.</strong> TikTok advises against repeatedly switching account types. Your business verification is not saved, so you may need to verify again.</span>
            </li>
            <li className="flex gap-3">
              <X className="mt-1.5 size-5 shrink-0 text-[#8a5a3c]" strokeWidth={2.5} aria-hidden="true" />
              <span><strong className="text-[#173f35]">Verification is not guaranteed.</strong> You need valid business information and documents, and the feature depends on market and account eligibility. Business verification is also separate from TikTok&apos;s blue-checkmark badge.</span>
            </li>
          </ul>
          <p>
            For a creator with no business documents, the plain-text fallback is more honest and usually simpler than changing the account just to chase a link field.
          </p>
        </ArticleSection>

        <ArticleSection id="workarounds" title="What you can do instead, with the trade-offs">
          <div className="space-y-5">
            {options.map((option) => (
              <section key={option.name} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <h3 className="text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">{option.name}</h3>
                <dl className="mt-4 space-y-3 text-base leading-7">
                  <div><dt className="inline font-bold text-[#173f35]">Result: </dt><dd className="inline">{option.result}.</dd></div>
                  <div><dt className="inline font-bold text-[#173f35]">Best for: </dt><dd className="inline">{option.bestFor}.</dd></div>
                  <div><dt className="inline font-bold text-[#173f35]">Trade-off: </dt><dd className="inline">{option.tradeoff}.</dd></div>
                </dl>
              </section>
            ))}
          </div>
          <h3 className="pt-3 text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">About the Instagram hop</h3>
          <p>
            Older guides tell you to tap <strong className="text-[#173f35]">Add Instagram</strong> on Edit profile, then rely on the website in your Instagram bio. That creates two taps across two apps and depends on a social integration your TikTok app may not offer. TikTok&apos;s current profile-link guide says it no longer supports links that open or sign you into other social media apps, although links to those platforms&apos; websites can still be added when your account has the website feature.
          </p>
          <p>
            If your app still offers an Instagram connection, treat it as a cross-promotion option, not a reliable bio-link substitute. Otherwise, write a handle such as <strong className="text-[#173f35]">@yourname on Instagram</strong> as plain text. Keep your website address in your Instagram bio too, so the people who do make the hop know where to go next.
          </p>
          <h3 className="pt-3 text-xl font-extrabold tracking-[-0.03em] text-[#173f35]">Make the plain-text address usable</h3>
          <ul className="list-disc space-y-3 pl-6 marker:text-[#55732f]">
            <li>Use a short address such as <strong className="text-[#173f35]">yourname.com</strong> or your free GetPersonalBrand address.</li>
            <li>Put it on its own line after a clear reason to visit: <strong className="text-[#173f35]">Portfolio and booking: yourname.com</strong>.</li>
            <li>Say the same address out loud in relevant videos. Avoid long paths, query strings, and a different short link every week.</li>
            <li>Never claim the plain text is tappable. Tell viewers to type the address into their browser.</li>
          </ul>
        </ArticleSection>

        <ArticleSection id="stable-address" title="Use one address that can outlast the workaround">
          <p>
            Whether the address is tapped or typed, keep it stable. Old videos can keep sending new viewers to your profile for months. If every video promotes a different campaign URL, those older visits dead-end or land somewhere irrelevant.
          </p>
          <p>
            Point the bio to one page you control and update that page instead. It can hold your best work, current offer, contact details, and a small set of useful links. A personal website is enough. You do not need to rent a separate link-list tool just because the top search results sell one.
          </p>
          <ul className="space-y-3">
            {[
              "Keep the public address unchanged when you redesign the page.",
              "Put the current priority first, then keep evergreen work and contact details below it.",
              "Use your own domain when you can, or a stable free GPB address while you get started.",
              "Test the page on a phone and in a logged-out browser before promoting it.",
            ].map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </ArticleSection>

        <ArticleSection id="tracking" title="Track whether TikTok brings visits and clicks">
          <p>
            On GetPersonalBrand, open <strong className="text-[#173f35]">Analytics</strong> and choose a date range. Check <strong className="text-[#173f35]">Page views</strong>, <strong className="text-[#173f35]">Link clicks</strong>, and <strong className="text-[#173f35]">Top links</strong>. Under <strong className="text-[#173f35]">Top referrers</strong>, look for <strong className="text-[#173f35]">tiktok.com</strong> rather than the label TikTok.
          </p>
          <p>
            Referrer data is not guaranteed. TikTok&apos;s in-app browser, privacy controls, or a typed plain-text visit can produce a <strong className="text-[#173f35]">Direct</strong> visit instead. Use referrer trends alongside clicks and page views, not as a perfect count of every TikTok visitor.
          </p>
          <p>
            Give a new video or destination enough time to collect activity, then compare the same 7-day or 30-day window. If TikTok views rise but site visits do not, make the address easier to find and the call to action more specific. If visits rise but outgoing link clicks do not, improve the destination page before adding more links.
          </p>
        </ArticleSection>

        <ArticleSection id="faq" title="Frequently asked questions">
          <div className="space-y-6">
            {faqs.map((faq) => (
              <section key={faq.question}>
                <h3 className="text-xl font-extrabold tracking-[-0.025em] text-[#173f35]">{faq.question}</h3>
                <p className="mt-2">{faq.answer}</p>
              </section>
            ))}
          </div>
        </ArticleSection>

        <ArticleSection id="sources" title="Sources and verification notes">
          <ul className="list-disc space-y-3 pl-6 marker:text-[#55732f]">
            <li><SourceLink href="https://support.tiktok.com/en/getting-started/setting-up-your-profile/adding-a-website-to-your-profile">TikTok: Adding a website link to your profile</SourceLink>: eligibility, current Links &gt; Add steps, and social-app link limitation.</li>
            <li><SourceLink href="https://support.tiktok.com/en/using-tiktok/growing-your-audience/switching-to-a-creator-or-business-account">TikTok: Accounts on TikTok</SourceLink>: the 1,000-follower rule, Verified Business Account links, music access, and switching warnings.</li>
            <li><SourceLink href="https://ads.tiktok.com/resources/help/article/about-business-registration">TikTok for Business: About business verification</SourceLink>: feature availability and market differences.</li>
            <li><SourceLink href="https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio/">Buffer: How to Add a Link to Your TikTok Bio</SourceLink>: business-registration prompt and the two attributed app screenshots.</li>
            <li><SourceLink href="https://www.shopify.com/blog/how-to-add-link-to-tiktok-bio">Shopify: How To Add a Link to Your TikTok Bio</SourceLink>: current Verified Business Account wording and plain-text alternative.</li>
          </ul>
          <p className="text-sm text-[#62766d]">
            Rules, labels, and official sources checked December 16, 2026. The screenshots are reproduced from Buffer&apos;s guide to document the two app states discussed above. TikTok can vary features by region, app version, and account.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Give your TikTok audience one useful destination.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Build a free personal site for your links, story, work, and contact details. Use its stable address as your TikTok bio link now or when the clickable field becomes available.
          </p>
          <Link href="/register" className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]">
            Build your free site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
