import type { Metadata } from "next"
import Link from "next/link"
import { requireAdmin } from "@/lib/admin"
import { getMarketingStats } from "@/lib/analytics/marketing-stats"
import { parseRange, STATS_RANGES } from "@/lib/analytics/stats"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Marketing analytics | GetPersonalBrand", robots: { index: false } }

type PageProps = { searchParams: Promise<{ days?: string | string[] }> }

function StatCard({ label, value, format }: { label: string; value: number; format?: (value: number) => string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{format ? format(value) : value.toLocaleString()}</p>
    </div>
  )
}

export default async function MarketingAnalyticsPage({ searchParams }: PageProps) {
  await requireAdmin()
  const params = await searchParams
  const days = parseRange(Array.isArray(params.days) ? params.days[0] : params.days) ?? 30
  const stats = await getMarketingStats(days)

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/admin" className="text-sm text-blue-600 hover:underline">Back to admin</Link>
            <h1 className="mt-2 text-2xl font-bold text-gray-900">Marketing analytics</h1>
            <p className="mt-1 text-sm text-gray-500">Read-only, cookieless analytics for getpersonalbrand.com.</p>
          </div>
          <nav className="flex gap-2" aria-label="Date range">
            {STATS_RANGES.map((range) => (
              <Link
                key={range}
                href={`/admin/analytics?days=${range}`}
                aria-current={days === range ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium ${days === range ? "bg-gray-900 text-white" : "border border-gray-300 bg-white text-gray-700"}`}
              >
                {range} days
              </Link>
            ))}
          </nav>
        </div>

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Marketing totals">
          <StatCard label="Page views" value={stats.totals.views} />
          <StatCard label="Unique visitors" value={stats.totals.uniqueVisitors} />
          <StatCard label="Builder starts" value={stats.totals.builderStarts} />
          <StatCard label="Signups" value={stats.totals.signups} />
        </section>

        <section aria-labelledby="resume-link-stats">
          <h2 id="resume-link-stats" className="text-lg font-semibold text-gray-900">Résumé link fake door</h2>
          <p className="mt-1 text-sm text-gray-500">Distinct signed-in owners in the selected period. For the 15% launch decision, select 30 days and read the result on day 30 after launch.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <StatCard label="Owners who saw it" value={stats.resumeLink.ownersSeen} />
            <StatCard label="Owners who clicked" value={stats.resumeLink.ownersClicked} />
            <StatCard label="Owner click-through rate" value={stats.resumeLink.clickThroughRate} format={(rate) => `${(rate * 100).toFixed(1)}%`} />
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Page views by page</h2>
            {stats.pages.length === 0 ? <p className="text-sm text-gray-500">No page views in this period.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500"><th className="pb-2 font-medium">Page</th><th className="pb-2 text-right font-medium">Views</th></tr></thead>
                <tbody>{stats.pages.map((page) => <tr key={page.path} className="border-t border-gray-100"><td className="py-2 text-gray-900">{page.path}</td><td className="py-2 text-right tabular-nums text-gray-900">{page.views.toLocaleString()}</td></tr>)}</tbody>
              </table>
            )}
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Top referrers</h2>
            {stats.referrers.length === 0 ? <p className="text-sm text-gray-500">No referrer data in this period.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500"><th className="pb-2 font-medium">Source</th><th className="pb-2 text-right font-medium">Views</th></tr></thead>
                <tbody>{stats.referrers.map((referrer) => <tr key={referrer.source} className="border-t border-gray-100"><td className="py-2 text-gray-900">{referrer.source}</td><td className="py-2 text-right tabular-nums text-gray-900">{referrer.views.toLocaleString()}</td></tr>)}</tbody>
              </table>
            )}
          </section>
        </div>

        <section className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Daily activity</h2>
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="text-left text-gray-500"><th className="pb-2 font-medium">Date (UTC)</th><th className="pb-2 text-right font-medium">Page views</th><th className="pb-2 text-right font-medium">Unique visitors</th><th className="pb-2 text-right font-medium">Builder starts</th><th className="pb-2 text-right font-medium">Signups</th></tr></thead>
            <tbody>{stats.timeSeries.slice().reverse().map((day) => <tr key={day.date} className="border-t border-gray-100"><td className="py-2 text-gray-900">{day.date}</td><td className="py-2 text-right tabular-nums text-gray-900">{day.views.toLocaleString()}</td><td className="py-2 text-right tabular-nums text-gray-500">{day.uniqueVisitors.toLocaleString()}</td><td className="py-2 text-right tabular-nums text-gray-900">{day.builderStarts.toLocaleString()}</td><td className="py-2 text-right tabular-nums text-gray-900">{day.signups.toLocaleString()}</td></tr>)}</tbody>
          </table>
        </section>
      </div>
    </main>
  )
}
