import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ZoomIn } from "lucide-react"
import { appUrl } from "@/lib/site-url"

const title = "How it works"
const description = "See how to build and publish a personal website with GetPersonalBrand, from choosing a template to connecting a domain and tracking visits."
const url = appUrl("/features")

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["/share-card.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/share-card.png"] },
}

const features = [
  {
    id: "templates",
    heading: "Templates",
    text: "Sign up with a username for your site, then choose Modern, Bold or Classic. Add your name, headline and links to turn the template into your first draft.",
    alt: "Modern selected alongside Bold and Classic in the template picker",
    width: 1152,
    height: 663,
    accent: "bg-[#e6f4ff]",
  },
  {
    id: "editor",
    heading: "Editor & blocks",
    text: "Drag Hero, About, Links, Portfolio, Contact and Divider blocks into the order you want. Upload a profile photo, edit your text on the page and open Draft preview to see how it looks.",
    alt: "Page Editor with six blocks in the sidebar and a profile photo upload for Fern Press",
    width: 1536,
    height: 1302,
    accent: "bg-[#f1ebff]",
  },
  {
    id: "inbox",
    heading: "Contact form & inbox",
    text: "Select “Show contact form” in your Contact block and leave the email field blank to keep your address private. Submissions go through spam checks before they reach Messages, where you can mark them as read or delete them.",
    alt: "The Messages inbox with a new exhibition inquiry and a read workshop request",
    width: 1260,
    height: 612,
    accent: "bg-[#fff0df]",
  },
  {
    id: "privacy",
    heading: "Privacy & control",
    text: "Your edits stay in draft until you choose Publish, and you can take the site offline with Unpublish. Visitors can use “Report this page” to flag spam, impersonation or other abuse.",
    alt: "Report a page form with a username field and reasons for reporting abuse",
    width: 936,
    height: 596,
    accent: "bg-[#e6f4ff]",
  },
  {
    id: "domain",
    heading: "Custom domain",
    text: "Share the site address on your dashboard as soon as you publish. To use a domain you already own, look for Custom Domains in Settings.",
    steps: [
      "Enter the domain name without https:// or a path and select Add Domain.",
      "At your DNS provider, add the A and TXT records shown for your domain.",
      "Return to Settings and select Check again to confirm the status is Verified.",
    ],
    alt: "Custom Domains showing example A and TXT records and the Check again button",
    width: 1080,
    height: 741,
    accent: "bg-[#f1ebff]",
  },
  {
    id: "analytics",
    heading: "Analytics",
    text: "After you share your link, compare page views, unique visitors and link clicks over 7, 30 or 90 days. Check the daily chart for spikes and the top referrers to see where visitors came from.",
    alt: "Analytics dashboard with 30 days of page views, unique visitors, link clicks and the top referrer",
    width: 1560,
    height: 956,
    accent: "bg-[#fff0df]",
  },
  {
    id: "names",
    heading: "Name finder",
    text: "Describe your project and choose a style to get name ideas and see which domains look open. Save favorites in your browser or choose “More like this” to explore similar names.",
    alt: "Name finder with a print studio description and the Says what it is style selected",
    width: 1170,
    height: 518,
    accent: "bg-[#e6f4ff]",
  },
]

export default function FeaturesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 text-[#173f35] sm:px-8 lg:px-10">
      <header className="py-14 text-center sm:py-20">
        <h1 className="text-5xl font-extrabold tracking-[-0.055em] sm:text-7xl">How it works</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#527263] sm:text-xl">
          Sign up, pick a template and edit your blocks. Publish your site, share the link and track visits in Analytics.
        </p>
      </header>

      {features.map(({ id, heading, text, steps, alt, width, height, accent }, index) => (
        <section
          key={id}
          aria-labelledby={id}
          className="grid items-center gap-8 border-t border-[#173f35]/10 py-12 sm:py-16 lg:grid-cols-[2fr_3fr] lg:gap-16"
        >
          <div>
            <h2 id={id} className="text-3xl font-extrabold tracking-[-0.045em] sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-[#527263]">{text}</p>
            {steps && (
              <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6 marker:font-bold">
                {steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
              </ol>
            )}
            {id === "names" && (
              <Link href="/names" className="mt-5 inline-flex items-center gap-2 font-bold hover:underline">
                Try the name finder <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
          <a
            href={`/features/${id}.png`}
            className={`group relative block cursor-zoom-in rounded-3xl p-3 sm:p-6 ${accent}`}
          >
            <span className="sr-only">View full-size screenshot of </span>
            <Image
              src={`/features/${id}.png`}
              alt={alt}
              width={width}
              height={height}
              unoptimized
              loading={index === 0 ? "eager" : "lazy"}
              className="h-auto w-full rounded-xl shadow-md ring-1 ring-[#173f35]/10"
            />
            <ZoomIn aria-hidden="true" className="absolute -right-2 -bottom-2 size-7 rounded-full bg-white p-1.5 shadow-sm group-hover:bg-[#d8ff8d] sm:size-9 sm:p-2" />
          </a>
        </section>
      ))}

      <div className="mb-16 rounded-3xl bg-[#173f35] px-6 py-14 text-center text-white">
        <h2 className="text-3xl font-extrabold tracking-[-0.045em] sm:text-4xl">Ready to build your site?</h2>
        <Link
          href="/register"
          className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#d8ff8d] px-6 py-3.5 text-sm font-extrabold text-[#173f35] hover:bg-white"
        >
          Start free <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </main>
  )
}
