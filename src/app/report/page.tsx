import type { Metadata } from "next"
import Link from "next/link"
import { ReportForm } from "./report-form"

export const metadata: Metadata = {
  title: "Report a page | GetPersonalBrand",
  robots: { index: false },
}

type PageProps = { searchParams: Promise<{ site?: string | string[] }> }

export default async function ReportPage({ searchParams }: PageProps) {
  const { site } = await searchParams
  const initialSite = (Array.isArray(site) ? site[0] : site)?.trim().slice(0, 64) ?? ""

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Report a page</h1>
          <p className="mt-2 text-sm text-gray-600">
            Tell us about a GetPersonalBrand page that is phishing, impersonating someone, spam or illegal. We review
            every report. Read the <Link href="/acceptable-use" className="text-blue-600 hover:text-blue-500">acceptable use policy</Link>.
          </p>
        </div>
        <ReportForm initialSite={initialSite} />
      </div>
    </main>
  )
}
