import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/contact-form-vs-email-address"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "Contact form vs email address: what belongs on your personal site?"
const description =
  "Compare contact forms and public email addresses on spam, trust, and friction, then set up both with a separate alias and a form that does not hide your main address."

export const metadata: Metadata = {
  title: { absolute: "Contact Form vs Email Address on a Personal Site" },
  description,
  keywords: [
    "contact form vs email address",
    "contact form or email address",
    "personal website contact form",
    "publish email address on website",
    "contact form spam",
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
    title: "Contact Form vs Email Address on a Personal Site",
    description,
    images: ["/share-card.png"],
  },
}

const comparison = [
  {
    label: "Spam exposure",
    form: "Bots can submit the form. Honeypots, rate limits, and other checks can reduce junk.",
    email: "Bots can harvest the address. Mail filters and a replaceable public alias can limit the impact.",
  },
  {
    label: "Trust",
    form: "A clear on-page process can feel professional, but only if the sender knows it worked and when to expect a reply.",
    email: "A visible address offers a direct route to a person, and the sender usually keeps a copy in Sent mail.",
  },
  {
    label: "Visitor friction",
    form: "No email app is needed. Long forms, puzzles, and unclear errors create friction.",
    email: "The visitor can copy the address or use a mailto link, which may open an email app they do not use.",
  },
  {
    label: "Message handling",
    form: "Submissions can be validated, stored in one inbox, and used to trigger a notification.",
    email: "Messages arrive as ordinary email threads, with no website inbox or structured submission record.",
  },
  {
    label: "Setup",
    form: "Requires a form backend and ongoing attention to delivery and spam checks.",
    email: "A link is quick to publish, but choosing and protecting the public address still matters.",
  },
]

const setupSteps = [
  {
    title: "Add the Contact block",
    text: "Open your site in the GetPersonalBrand editor and add a Contact block. Give it a direct title such as Contact me or Ask about my work.",
  },
  {
    title: "Turn on the form",
    text: "Select Show contact form. The public form asks for a name, email address, and message, then shows Message sent. Thank you. after a successful submission.",
  },
  {
    title: "Add a separate email alias",
    text: "If you want to offer email too, enter a public alias in the Contact email field. Do not use the private address you rely on for banking, account recovery, or personal mail. Leave the field empty if you want a form-only page.",
  },
  {
    title: "Set expectations near the form",
    text: "Use an About block above the Contact block to explain what messages you welcome and when you normally reply. Only promise a response window you can meet.",
  },
  {
    title: "Publish and send yourself a test",
    text: "Publish the site, open its public address, and submit a real test message. Check that the confirmation appears and that the message reaches your GPB Messages inbox.",
  },
]

const antiSpamChecks = [
  "A hidden honeypot field silently drops submissions when a bot fills it in.",
  "Rate limits restrict repeated submissions from one network address and across an individual site.",
  "Every valid submission that passes the spam checks is stored in your GPB inbox, even if its email notification cannot be delivered.",
  "When email is configured, GPB sends a notice to your account email with the visitor's address as the reply-to address.",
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

export default function ContactFormVsEmailPage() {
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
            The practical answer is usually both: a simple form with spam checks, plus a separate public email alias for people who prefer to write directly.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 16, 2026</span>
            <span>9 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Use a form for convenience and an alias for choice. Keep your main address private.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              A contact form keeps visitors on your site and does not reveal your receiving address. A public email alias gives visitors a familiar alternative and a copy of their message. Neither option is spam-proof, so use a form with spam checks and an alias you can filter or replace rather than publishing your primary address.
            </p>
          </div>
        </section>

        <ArticleSection id="comparison" title="Contact form vs email address: the real trade-offs">
          <p>
            The choice is not just about how much spam reaches you. It also changes what a visitor has to do, what evidence they get that the message worked, and how easily you can find that message later.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-[#173f35]/10 bg-white">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm leading-6">
              <caption className="sr-only">Comparison of contact forms and public email addresses</caption>
              <thead className="bg-[#eef2e7] text-[#173f35]">
                <tr>
                  <th scope="col" className="px-5 py-4 font-extrabold">Question</th>
                  <th scope="col" className="px-5 py-4 font-extrabold">Contact form</th>
                  <th scope="col" className="px-5 py-4 font-extrabold">Public email address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#173f35]/10">
                {comparison.map((row) => (
                  <tr key={row.label} className="align-top">
                    <th scope="row" className="px-5 py-5 font-extrabold text-[#173f35]">{row.label}</th>
                    <td className="px-5 py-5">{row.form}</td>
                    <td className="px-5 py-5">{row.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            For a personal site, the email option does not need to be your everyday private address. A separate alias gives you most of the trust and flexibility of email without making your primary inbox the public contact point.
          </p>
        </ArticleSection>

        <ArticleSection id="spam-evidence" title="Will a form actually reduce spam? The evidence is mixed">
          <p>
            Form vendors often recommend forms. In its <a href="https://wpforms.com/contact-form-vs-email-address-which-is-better/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">contact form vs email address comparison</a>, WPForms argues that forms offer spam controls, structured information, routing, and stored entries. It also acknowledges that unprotected forms attract automated submissions and recommends offering both options. WPForms sells form software, so treat its recommendation as a vendor perspective, not neutral research.
          </p>
          <p>
            Independent bloggers have reported less tidy results. In October 2025, <a href="https://dbushell.com/2025/10/07/email-the-final-form/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">David Bushell wrote</a> that his unobscured email address received less spam than his contact form. He had tried custom filtering and added Cloudflare Turnstile as another defense.
          </p>
          <p>
            In a <a href="https://danq.me/2025/10/11/email-vs-contact-form-spam/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">response about the same discussion</a>, Dan Q reported approximately the same amount of spam from forms and exposed addresses after filtering. His setup uses honeypots and other form checks, alongside content-specific email aliases that help his filters spot identical junk sent to multiple addresses.
          </p>
          <div className="rounded-2xl border border-[#173f35]/10 bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
            These blogger reports are individual experiences, not a controlled study or a universal spam rate. Your results will depend on your site, attackers, filters, and setup. The safe conclusion is narrower: hiding an address does not make a form immune, and publishing an address does not guarantee a flood.
          </div>
          <p>
            Chris Ferdinandi at Go Make Things <a href="https://gomakethings.com/articles/why-i-publish-my-email-address-on-the-web-and-how-i-prevent-spam/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">chose direct email</a> because it felt more personal and avoided a form that went into the void. His 2019 account credits mail-provider filtering and encoded addresses for keeping spam manageable. That is another useful experience, but it is older and should not be treated as a guarantee.
          </p>
        </ArticleSection>

        <ArticleSection id="trust" title="Why a form feels trustworthy, and why it can feel like a black hole">
          <p>
            A good form keeps the visitor in the same visual experience. The fields explain what to provide, browser autofill can help, and nobody has to find or configure an email application. A clear success message closes the loop instead of leaving the visitor to wonder whether pressing Send did anything.
          </p>
          <p>
            A bad form does the opposite. The visitor writes a message, submits it, and receives no meaningful confirmation, no copy, and no idea when a person might respond. Generic errors, unnecessary required fields, and difficult CAPTCHA puzzles make the process feel even less human.
          </p>
          <p>
            Nielsen Norman Group&apos;s 2019 <a href="https://www.nngroup.com/articles/contact-us-pages/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">Contact Us page guidelines</a> recommend complete contact details rather than only a form, and telling people when to expect a reply. Its qualitative study covered 20 business professionals using 40 corporate sites, not personal sites. Still, the underlying lesson transfers well: a contact method feels more credible when the visitor knows what happens next.
          </p>
          <div className="rounded-[26px] bg-[#eef2e7] p-6 sm:p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">A trustworthy minimum</h3>
            <ul className="mt-5 space-y-3">
              <li className="flex gap-3 text-base leading-7"><Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" /><span>Ask only for a name, reply address, and message.</span></li>
              <li className="flex gap-3 text-base leading-7"><Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" /><span>Show a specific success or error message after submission.</span></li>
              <li className="flex gap-3 text-base leading-7"><Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" /><span>State a realistic reply window, such as within three working days, only if you can honor it.</span></li>
              <li className="flex gap-3 text-base leading-7"><Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" /><span>Offer a public email alias for visitors who prefer their own mail app or want a sent copy.</span></li>
            </ul>
          </div>
        </ArticleSection>

        <ArticleSection id="email-alias" title="If you publish an address, use an alias before you obfuscate it">
          <p>
            An alias is a public address that forwards to a destination you control. Depending on your provider, you may be able to disable it, route it to a label, or replace it without changing your main account address. Mozilla&apos;s 2021 <a href="https://blog.mozilla.org/en/firefox/burner-email-firefox-relay/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">email alias guidance</a> recommends keeping your main address for important private communication and notes a key limitation: some services forward mail without letting you reply from the alias.
          </p>
          <p>
            Test the whole conversation before publishing. Send a message to the alias, reply as the site owner, and check which address the recipient sees. If your provider offers no suitable alias, a separate mailbox dedicated to public contact is another option. A plus-tagged address can help with filtering, but it still reveals the base address and usually cannot be disabled independently.
          </p>
          <h3 className="pt-4 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">What obfuscation buys you</h3>
          <p>
            Writing an address as name at example dot com, encoding characters, using an image, or decoding it with JavaScript may stop some simple scrapers. It does not make the address secret. The W3C&apos;s 2008 <a href="https://www.w3.org/blog/2008/09/email_address_obfuscation/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">obfuscation discussion</a> describes the trade-off plainly: techniques that preserve the full address are often straightforward to decode, while stronger barriers can hurt usability and accessibility.
          </p>
          <p>
            Cloudflare&apos;s <a href="https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">Email Address Obfuscation documentation</a> gives a concrete example. Its system hides addresses from bots with a decode script, while its documentation notes that writing out an address or using an image removes the convenience of a clickable link.
          </p>
          <p>
            Start with a replaceable alias and a readable, clickable address. Add obfuscation only if you understand its limits and can test copying, clicking, keyboard use, screen-reader output, and behavior with JavaScript disabled. Keep the form as a usable fallback. Never make an image the only way to discover your address.
          </p>
        </ArticleSection>

        <ArticleSection id="gpb-setup" title="The recommended GetPersonalBrand setup">
          <p>
            You can put this recommendation into practice on a free GetPersonalBrand site. The Contact block supports a form and an optional email link independently, so you can offer both without exposing the address that receives form submissions.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {setupSteps.map((step, index) => (
              <li key={step.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">{index + 1}</span>
                  <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{step.title}</h3>
                </div>
                <p className="mt-4 text-base leading-7">{step.text}</p>
              </li>
            ))}
          </ol>
          <h3 className="pt-4 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35]">What handles delivery and spam</h3>
          <ul className="mt-5 space-y-3">
            {antiSpamChecks.map((check) => (
              <li key={check} className="flex gap-3 text-base leading-7">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{check}</span>
              </li>
            ))}
          </ul>
          <p>
            GPB currently shows an on-page success message but does not send visitors an automatic email receipt. If you want senders to have a copy and a direct email thread, that is another reason to provide the separate alias as an alternative.
          </p>
        </ArticleSection>

        <ArticleSection id="notifications" title="Do not mark form notifications as spam">
          <p>
            A form notification is mail from your own website, even when the message inside it is junk. Marking the notification itself as spam can teach your provider to treat later notices as unwanted, including notices about genuine enquiries.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Send a test after publishing and look for the subject New message from your GetPersonalBrand site.</li>
            <li>If it lands in junk, use your provider&apos;s Not spam control instead of deleting the whole setup.</li>
            <li>Create a filter for that exact notification subject and apply a Contact label. Do not create a rule that automatically deletes these messages.</li>
            <li>Review the GPB Messages inbox as your backup record. Delete individual junk submissions there rather than training your mail provider to reject every form notice.</li>
            <li>If junk becomes unmanageable, adjust the public alias or form protection strategy. Keep real messages reachable while you change the setup.</li>
          </ol>
        </ArticleSection>

        <ArticleSection id="decision" title="A simple decision for your site">
          <div className="grid gap-5 md:grid-cols-3">
            <section className="rounded-3xl border-2 border-[#55732f] bg-[#eef2e7] p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#55732f]">Best default</p>
              <h3 className="mt-3 text-xl font-extrabold text-[#173f35]">Form plus alias</h3>
              <p className="mt-3 text-base leading-7">Choose this when you want the easiest on-page option and a direct email alternative without publishing your main address.</p>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#62766d]">Acceptable alternative</p>
              <h3 className="mt-3 text-xl font-extrabold text-[#173f35]">Form only</h3>
              <p className="mt-3 text-base leading-7">Choose this when you cannot maintain a public alias. Use a short form, visible confirmation, and a realistic reply expectation.</p>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#62766d]">Simplest option</p>
              <h3 className="mt-3 text-xl font-extrabold text-[#173f35]">Alias only</h3>
              <p className="mt-3 text-base leading-7">Choose this when you prefer ordinary email threads and your mail filtering is good. Expect some visitors to dislike the mail-app handoff.</p>
            </section>
          </div>
          <p>
            You do not need a perfect permanent answer. Start with a protected form and a separate alias, test both, and watch where real messages and junk actually arrive. The best contact setup is one that visitors trust and you reliably check.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Give people a contact option that works.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Add a Contact block to a free GetPersonalBrand site, turn on the form, and add a separate email alias when you want to offer both.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Add a contact form to your free site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
