import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/what-not-to-put-on-your-personal-website"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "What not to put on your personal website: a privacy checklist before you publish"
const description =
  "A pre-publish privacy checklist for a personal site: address, birthday, phone, photo geotags, other people's details, confidential client work, and an email alias. Each item includes what to do instead."

export const metadata: Metadata = {
  title: { absolute: "What Not to Put on Your Personal Website: A Privacy Checklist" },
  description,
  keywords: [
    "what not to put on your personal website",
    "personal website privacy checklist",
    "personal website privacy",
    "what personal info is unsafe to put on my website",
    "strip photo location before uploading",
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
    title: "What Not to Put on Your Personal Website: A Privacy Checklist",
    description,
    images: ["/share-card.png"],
  },
}

const checklist = [
  {
    id: "address",
    item: "Your street address",
    why: "A home or office street address tells strangers where you live or work. Combined with a name and photo, it is enough for unwanted visits, mail, or identity checks.",
    instead: "Publish the city or region, such as Portland, Oregon, or Remote. If people need to visit a studio, use a booking form and share the address after you confirm the appointment.",
  },
  {
    id: "phone",
    item: "Your personal phone number",
    why: "A mobile number is easy to scrape, spam, and reuse for account recovery. Once it is on a public page, you cannot control who copies it.",
    instead: "Use a contact form. If you also want a direct line, use a separate work number or a replaceable alias, not the number tied to your bank and personal accounts.",
  },
  {
    id: "birthday",
    item: "Your full birthday",
    why: "A full date of birth is a common identity-check field. Pairing it with your name, city, and photo makes impersonation and account recovery attacks easier.",
    instead: "Leave the birthday off. If age matters for your work, use a range such as 30s, or mention years of experience instead of a birth year.",
  },
  {
    id: "email",
    item: "Your primary email address",
    why: "CISA advises against posting an email address in public because it can increase spam and give attackers a starting point. Your main inbox is also the recovery address for many accounts.",
    instead: "Use a contact form, or publish a separate email alias you can filter or replace. Keep the address you use for banking, password resets, and personal mail off the page.",
  },
  {
    id: "geotags",
    item: "Photos that still contain location data",
    why: "Phone photos often store GPS coordinates, the time, and device details in the file. A visitor who downloads the image may learn where you live, work, or spend time, even if the caption never says so.",
    instead: "Strip location before uploading. Share a copy with metadata removed, and crop or retake shots that show house numbers, street signs, school names, or a view from your window.",
  },
  {
    id: "schedule",
    item: "Your daily schedule or routine",
    why: "CISA specifically warns against posting schedule or routine details. Regular gym hours, commute times, or “I work from the café on Tuesdays” can tell someone when you are away from home.",
    instead: "Talk about the work, not the timetable. Offer a booking window or a contact form instead of a live calendar of where you will be.",
  },
  {
    id: "ids",
    item: "Government IDs, account numbers, and security answers",
    why: "Passport scans, license photos, tax IDs, bank details, and answers such as a first school or mother’s maiden name are credentials, not portfolio material. Screenshots of tickets, mail, or dashboards often leak the same data.",
    instead: "Keep identity documents and account records offline. If you need to prove a credential, name the issuer or license type without publishing the number, barcode, or document image.",
  },
  {
    id: "others",
    item: "Other people’s details without permission",
    why: "A personal site can expose clients, kids, colleagues, partners, and friends. Names, faces, schools, workplaces, and private stories belong to those people, not only to you.",
    instead: "Ask first, and leave people out when you cannot get a clear yes. For children, use no full names, schools, or identifiable photos unless a parent or guardian has agreed and the risk is acceptable.",
  },
  {
    id: "client-work",
    item: "Confidential client work",
    why: "Unreleased products, internal screenshots, private metrics, and named case studies can break a client agreement even when the work looks impressive. Confidentiality is about what you promised, not only about what is already public.",
    instead: "Publish only work you own or have written permission to show. Anonymize the client, remove private numbers, and wait until the project is public if the agreement requires it.",
  },
  {
    id: "travel",
    item: "Travel dates and empty-house signals",
    why: "“Away until the 28th,” live trip posts, and photos of packed bags tell people the house is empty. The same is true of a public note that you are at a conference this week.",
    instead: "Share travel after you return, or keep dates private. If you need to pause enquiries, say you are slower to reply this week without naming the trip or the dates.",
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

export default function WhatNotToPutOnYourPersonalWebsitePage() {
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
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            If you are asking what personal info is unsafe to put on your website, start here. Run this checklist, then publish.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 20, 2026</span>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              Keep contact details, location clues, and other people’s private information off the page.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              A personal website is meant to be found. That is useful for work, and risky for anything you would not hand to a stranger. Leave off your street address, personal phone, full birthday, primary email, photo geotags, daily routine, ID numbers, other people’s details, confidential client work, and travel dates. Use a city, a form, an alias, and permission instead.
            </p>
          </div>
        </section>

        <ArticleSection id="why-personal-site" title="Why a personal website needs its own privacy check">
          <p>
            Most search results for this question are social-media safety lists. Those lists help, but a personal site is different: you control the page, search engines can index it, and visitors can download the files you upload. CISA’s{" "}
            <a href="https://www.cisa.gov/news-events/news/guidelines-publishing-information-online" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              Guidelines for Publishing Information Online
            </a>{" "}
            treat blogs and personal websites as public. The agency advises people not to post an address, phone number, email, or schedule details, and to remember that cached copies can remain after a page changes.
          </p>
          <p>
            The National Network to End Domestic Violence’s Safety Net project makes a similar point in{" "}
            <a href="https://www.techsafety.org/privacyconsiderationsonlinecontent" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              Privacy Considerations When Posting Content Online
            </a>
            : landmarks in a photo can reveal where you are, and sharing friends or family can reveal things they did not want published. Ask whether you have their permission.
          </p>
          <p>
            This checklist is safety basics for a personal site. It is not legal advice. If you are dealing with stalking, harassment, a court order, or a workplace confidentiality dispute, get help from a qualified professional or a local support service.
          </p>
        </ArticleSection>

        <ArticleSection id="checklist" title="The 10-item pre-publish checklist">
          <p>
            Read each item against the draft you are about to publish. If the answer is yes, use the replacement before you go live.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {checklist.map((entry, index) => (
              <li key={entry.id} id={entry.id} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{entry.item}</h3>
                </div>
                <p className="mt-4 text-base leading-7">{entry.why}</p>
                <p className="mt-4 text-base leading-7">
                  <strong className="font-extrabold text-[#173f35]">Do this instead:</strong> {entry.instead}
                </p>
              </li>
            ))}
          </ol>
        </ArticleSection>

        <ArticleSection id="photo-metadata" title="Strip photo location before you upload">
          <p>
            The visible photo is only part of the file. Many cameras write EXIF metadata into JPEG images, including GPS coordinates. A portfolio shot taken at home can carry the same location data as a map pin. Cropping the picture does not always remove that hidden data.
          </p>
          <p>
            Do this before the file leaves your device:
          </p>
          <ul className="space-y-3">
            <li className="flex gap-3 text-base leading-7">
              <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span>Turn off camera location if you do not need it, so new photos stop collecting GPS data.</span>
            </li>
            <li className="flex gap-3 text-base leading-7">
              <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span>On a phone, open the photo’s info or share options and remove or disable location before you export a copy.</span>
            </li>
            <li className="flex gap-3 text-base leading-7">
              <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span>On a computer, inspect the file properties and remove location and other personal metadata, or export a fresh copy from an editor that does not keep GPS fields.</span>
            </li>
            <li className="flex gap-3 text-base leading-7">
              <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
              <span>Check the pixels too: house numbers, school names, badges, whiteboards, and window views can identify a place even after metadata is gone.</span>
            </li>
          </ul>
          <p>
            GetPersonalBrand currently stores uploaded images as you send them. The upload check confirms the file is a JPEG, PNG, WebP, or GIF; it does not strip location metadata. Clean the file first, then upload.
          </p>
        </ArticleSection>

        <ArticleSection id="other-people" title="Other people: clients, kids, colleagues, permission, and confidentiality">
          <p>
            A personal site often includes other people because that is how work and life look. The privacy question is whether those people agreed to be on a public page that search engines can copy.
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold text-[#173f35]">Clients</h3>
              <p className="mt-3 text-base leading-7">
                Do not publish a client’s name, logo, quote, or unreleased work unless you have permission. A private Slack screenshot or unpublished dashboard is confidential even if you made it.
              </p>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold text-[#173f35]">Kids</h3>
              <p className="mt-3 text-base leading-7">
                Children’s names, schools, teams, and faces can locate a family. Default to leaving them off. If a photo is essential, remove names and location clues and get a parent or guardian’s agreement.
              </p>
            </section>
            <section className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
              <h3 className="text-xl font-extrabold text-[#173f35]">Colleagues</h3>
              <p className="mt-3 text-base leading-7">
                Coworkers may not want their photo, email, or private comments on your site. Credit a team without publishing personal contact details, and skip internal jokes or personnel issues.
              </p>
            </section>
          </div>
          <p>
            GetPersonalBrand’s{" "}
            <Link href="/acceptable-use" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              acceptable use policy
            </Link>{" "}
            says you should only publish content you own or have permission to use. Unauthorized use of someone’s likeness and disclosure of private information without a lawful basis are prohibited. You are responsible for permission for third-party images, testimonials, and other material on your site.
          </p>
        </ArticleSection>

        <ArticleSection id="changing-your-mind" title="If you change your mind: unpublish, search, and cached copies">
          <p>
            CISA is direct about this: once you publish something online, you cannot guarantee you can take it back. You can edit or remove the original page, but someone may already have seen it, saved it, or quoted it. Search engines also keep cached copies that can remain after a page is deleted or changed.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>
              Remove or rewrite the content on the live site first. On GetPersonalBrand, open the editor and use Unpublish to take the site offline, or edit the page and publish the safer version.
            </li>
            <li>
              If you control the site in Google Search Console, Google’s{" "}
              <a href="https://developers.google.com/search/docs/crawling-indexing/remove-information" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
                remove information guide
              </a>{" "}
              explains temporary Removals requests and permanent options: delete the content, password-protect the page, or add a noindex tag. A robots.txt block is not a reliable way to hide a page.
            </li>
            <li>
              If a page or image is already gone or substantially changed, Google’s{" "}
              <a href="https://support.google.com/webmasters/answer/7041154?hl=en" target="_blank" rel="noreferrer" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
                Refresh Outdated Content tool
              </a>{" "}
              can update search results. It does not delete the page from the web, and it will not help while the sensitive text is still live.
            </li>
            <li>
              Check other copies: image search, other search engines, archive sites, and files you sent to other people. Ask those hosts to update their copies when you can. Some copies may remain.
            </li>
          </ol>
          <p>
            Unpublishing is still worth doing. It stops new visitors from loading the page from your site. It does not erase every copy that already left your control.
          </p>
        </ArticleSection>

        <ArticleSection id="report-abuse" title="Report a page and follow the acceptable-use rules">
          <p>
            If you find a GetPersonalBrand page that is phishing, impersonating someone, spam, or illegal, use the{" "}
            <Link href="/report" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              report a page
            </Link>{" "}
            form. Include the site address, a description of the concern, and relevant evidence. Do not send passwords, authentication codes, or extra sensitive information.
          </p>
          <p>
            Before you publish, read the{" "}
            <Link href="/acceptable-use" className="font-semibold text-[#365f50] underline decoration-[#6b8f3d]/40 underline-offset-4">
              GetPersonalBrand acceptable use policy
            </Link>
            . It covers impersonation, harassment, doxxing, and private information. If your own site is being misused, or someone published your details without permission, report the page and keep a record of the URL.
          </p>
        </ArticleSection>

        <ArticleSection id="run-the-checklist" title="Run the checklist, then publish">
          <p>
            Open your draft and walk the ten items in order. Replace the street address with a city. Replace the personal phone with a form. Remove the birthday. Swap the primary email for an alias or a form. Strip photo locations. Cut the routine, the ID numbers, the unapproved names, the confidential client work, and the travel dates.
          </p>
          <p>
            Then publish. A personal site can still show your name, your work, and a safe way to reach you. The goal is a page you are comfortable handing to a stranger, because that is who the internet is.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Publish a site you can stand behind.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Build a free GetPersonalBrand site, run the privacy checklist, and publish only what you want a stranger to see.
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
