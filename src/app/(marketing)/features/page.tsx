import type { Metadata } from "next"
import Link from "next/link"
import { appUrl } from "@/lib/site-url"

export const metadata: Metadata = {
  title: "Features | GetPersonalBrand",
  description: "Bring your links, story, and selected work together on one personal website.",
  alternates: { canonical: appUrl("/features") },
}

export default function FeaturesPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16 text-[#173f35] sm:px-8">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Your links, story, and work. Together.</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[#527263]">Build a personal website with editable blocks for your introduction, links, background, portfolio, and contact details.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {[
          ["Tell your story", "Introduce yourself with a hero and about section. Share the background that matters to your visitors."],
          ["Share your work", "Add selected projects and useful links so people can explore what you do."],
          ["Make it yours", "Choose Modern, Bold, or Classic, customize your colors, and arrange your blocks in the editor."],
        ].map(([title, description]) => (
          <section key={title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-4 leading-7 text-[#527263]">{description}</p>
          </section>
        ))}
      </div>
      <section className="mt-10 rounded-3xl bg-[#d8ff8d] p-8">
        <h2 className="text-2xl font-bold">See what a finished site looks like</h2>
        <p className="mt-4 leading-7">Explore three fictional example sites, one for each template.</p>
        <Link href="/templates" className="mt-6 inline-flex rounded-full bg-[#173f35] px-6 py-3 font-bold text-white hover:bg-[#24594b]">Browse templates and live examples</Link>
      </section>
    </main>
  )
}
