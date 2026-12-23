import type { Metadata } from "next"
import Link from "next/link"
import { LegalPage, LegalSection } from "@/components/marketing/legal-page"
import { ABOUT_DESCRIPTION, aboutJsonLd } from "@/lib/about"

export const metadata: Metadata = {
  title: "About GetPersonalBrand",
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
}

const linkClass = "font-semibold text-[#365f50] underline underline-offset-4"

// Only facts already published elsewhere on the site (home page, Terms, Privacy) appear here.
// The origin story, operator identity and support address are added once Eric confirms them (CHA-8373, CHA-8357).

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd()).replace(/</g, "\\u003c") }}
      />
      <LegalPage
        eyebrow="About"
        title="Why GetPersonalBrand exists"
        summary="One page you own for your links, your story, and your best work, instead of three tools patched together."
        updated={false}
      >
        <LegalSection title="Why we built it">
          <p>
            Most people who want a presence online end up patching it together: a link-in-bio page for their social
            profiles, an about section on a professional network, and a portfolio on yet another service. Each one has
            its own login, its own look, and its own address to remember.
          </p>
          <p>
            GetPersonalBrand puts all three on one personal website, so the people you meet have one place to find
            everything you do.
          </p>
        </LegalSection>

        <LegalSection title="What it does">
          <ul className="list-disc space-y-2 pl-5 marker:text-[#6b8f3d]">
            <li>Start from a template and arrange blocks for your links, about section, portfolio, and contact details with a drag-and-drop editor. No code needed.</li>
            <li>Publish at your GetPersonalBrand address, or connect a custom domain you own.</li>
            <li>See aggregate visits and link clicks, without analytics cookies on your public site.</li>
          </ul>
          <p>
            See it all on the <Link href="/" className={linkClass}>home page</Link>, or{" "}
            <Link href="/register" className={linkClass}>build your site</Link>.
          </p>
        </LegalSection>

        <LegalSection title="Why it's free">
          <p>
            The core service is free to build and publish today, and no credit card is required to sign up. We do not
            sell your personal information.
          </p>
          <p>
            If that changes, the <Link href="/terms" className={linkClass}>Terms of Service</Link> will say so, and
            material changes are presented through the service before they apply.
          </p>
        </LegalSection>

        <LegalSection title="Your data">
          <p>
            Your site content is yours. The <Link href="/privacy" className={linkClass}>Privacy Policy</Link> explains
            what we store, how visitor analytics work, and how to ask for a copy of your information or its deletion.
          </p>
        </LegalSection>
      </LegalPage>
    </>
  )
}
