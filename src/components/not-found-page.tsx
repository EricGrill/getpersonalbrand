import { appUrl } from "@/lib/site-url"

export function NotFoundPage({ site = false }: { site?: boolean }) {
  // A missing user site can be on a custom domain, where relative links would stay on the tenant.
  const href = (path: string) => site ? appUrl(path) : path
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f2] px-5 py-16 text-[#173f35]">
      <div className="w-full max-w-lg rounded-3xl border border-[#173f35]/10 bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#527263]">404</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
          {site ? "This site is not available" : "Page not found"}
        </h1>
        <p className="mt-4 leading-7 text-[#435d53]">
          {site
            ? "It may have been moved, set to private, or suspended. Check the address or visit GetPersonalBrand to create your own site."
            : "Check the address or use one of these links to explore GetPersonalBrand."}
        </p>
        <nav aria-label="GetPersonalBrand" className="mt-8 flex flex-wrap items-center justify-center gap-5 text-sm font-bold">
          <a href={href("/")} className="rounded-full bg-[#173f35] px-6 py-3 text-white transition hover:bg-[#24594b]">
            Home
          </a>
          <a href={href("/features")} className="underline underline-offset-4">Features</a>
          <a href={href("/blog")} className="underline underline-offset-4">Blog</a>
        </nav>
      </div>
    </main>
  )
}
