import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { DEMO_SITES } from "@/lib/demo-sites"
import { getTemplate } from "@/lib/templates"
import { appUrl } from "@/lib/site-url"

export const metadata: Metadata = {
  title: "Templates | GetPersonalBrand",
  description: "Explore Modern, Bold, and Classic with three fictional example sites. Find a starting point for your own personal website.",
  alternates: { canonical: appUrl("/templates") },
}

export default function TemplatesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 text-[#173f35] sm:px-8">
      <p className="text-sm font-bold uppercase tracking-widest">Find your starting point</p>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">One story. Your style.</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[#527263]">
        Explore three templates in action. Each example uses a fictional persona and sample work created by GetPersonalBrand, not a real customer.
        Start with a template, then make the content, colors, and layout your own.
      </p>
      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {DEMO_SITES.map((example) => {
          const template = getTemplate(example.template)!
          return (
            <article key={template.id} className="flex flex-col overflow-hidden rounded-3xl border border-[#173f35]/15 bg-white">
              <Image src={template.preview} alt={`${template.name} template screenshot: ${example.name}, a fictional example`} width={900} height={1200} className="aspect-[3/4] w-full border-b border-[#173f35]/10 object-cover object-top" />
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#527263]">Fictional example</p>
                <h2 className="mt-2 text-3xl font-bold">{template.name}</h2>
                <p className="mt-3 text-[#527263]">{template.description}</p>
                <h3 className="mt-6 font-bold">Who it&apos;s for</h3>
                <p className="mt-2 leading-7 text-[#527263]">{example.audience}.</p>
                <div className="mt-auto flex flex-col gap-3 pt-6">
                  <Link href={`/site/${example.username}`} aria-label={`View live example: ${template.name}`} className="rounded-full border border-[#173f35] px-5 py-3 text-center font-bold hover:bg-[#f7f8f2]">View live example</Link>
                  <Link href="/register" aria-label={`Use this template: ${template.name}`} className="rounded-full bg-[#173f35] px-5 py-3 text-center font-bold text-white hover:bg-[#24594b]">Use this template</Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <p className="mt-8 text-sm text-[#527263]">Choose your template after registering. You can change it later in the editor.</p>
    </main>
  )
}
