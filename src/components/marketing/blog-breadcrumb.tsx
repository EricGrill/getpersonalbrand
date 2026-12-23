import Link from "next/link"

export function BlogBreadcrumb({ title }: { title: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm font-semibold text-[#527263]">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link href="/blog" className="underline underline-offset-4 hover:text-[#173f35]">Blog</Link></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
  )
}
