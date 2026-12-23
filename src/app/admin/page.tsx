import type { Metadata } from "next"
import { listNewestSites, listOpenReports, requireAdmin, searchSites } from "@/lib/admin"
import { listVerifiedNotServing } from "@/lib/domains"
import { domainNextStep, domainStatusLine, formatAge } from "@/lib/domain-status"
import { siteUrl } from "@/lib/site-url"
import { REASON_LABELS, type ReportReason } from "@/app/report/reasons"
import { DisableUserButton, ResolveReportButton, SuspendToggle } from "./admin-actions"

export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Admin | GetPersonalBrand", robots: { index: false } }

type PageProps = { searchParams: Promise<{ q?: string | string[] }> }

type SiteRow = Awaited<ReturnType<typeof listNewestSites>>[number]

function reasonLabel(reason: string) {
  return REASON_LABELS[reason as ReportReason] ?? reason
}

function SiteTable({ sites, empty }: { sites: SiteRow[]; empty: string }) {
  if (sites.length === 0) return <p className="text-sm text-gray-500">{empty}</p>
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-gray-500">
        <tr>
          <th className="py-2 pr-4">Username</th>
          <th className="py-2 pr-4">Email</th>
          <th className="py-2 pr-4">Created</th>
          <th className="py-2 pr-4">Status</th>
          <th className="py-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        {sites.map((site) => (
          <tr key={site.id} data-testid="admin-site" className="border-t border-gray-100 align-top">
            <td className="py-2 pr-4">
              <a href={siteUrl(site.user.username)} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                {site.user.username}
              </a>
            </td>
            <td className="py-2 pr-4 break-all">{site.user.email}</td>
            <td className="py-2 pr-4 whitespace-nowrap">{site.createdAt.toISOString().slice(0, 10)}</td>
            <td className="py-2 pr-4">
              {site.suspendedAt ? (
                <span className="text-red-700">Suspended{site.suspendedReason ? `: ${site.suspendedReason}` : ""}</span>
              ) : site.published ? (
                "Published"
              ) : (
                "Draft"
              )}
              {site.user.disabledAt && <span className="block text-red-700">User disabled</span>}
            </td>
            <td className="py-2 space-x-2 whitespace-nowrap">
              <SuspendToggle siteId={site.id} suspended={Boolean(site.suspendedAt)} />
              {!site.user.disabledAt && <DisableUserButton userId={site.user.id} username={site.user.username} />}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default async function AdminPage({ searchParams }: PageProps) {
  await requireAdmin()
  const { q } = await searchParams
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? ""

  const [reports, newest, results, domainHealth] = await Promise.all([
    listOpenReports(),
    listNewestSites(),
    query ? searchSites(query) : Promise.resolve(null),
    listVerifiedNotServing(),
  ])

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <h1 className="text-2xl font-bold text-gray-900">Admin</h1>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">
            Verified domains not serving ({domainHealth.domains.length})
          </h2>
          <p className="text-sm text-gray-600">
            Last route sync {formatAge(domainHealth.sync?.lastSyncAt ?? null)}
            {domainHealth.sync?.lastRouteWriteAt
              ? ` · last route write ${formatAge(domainHealth.sync.lastRouteWriteAt)}`
              : ""}
            {domainHealth.sync?.lastSyncError ? ` · last sync error: ${domainHealth.sync.lastSyncError}` : ""}
          </p>
          {domainHealth.domains.length === 0 ? (
            <p className="text-sm text-gray-500">Every verified domain is serving over HTTPS.</p>
          ) : (
            <ul className="space-y-3">
              {domainHealth.domains.map((domain) => (
                <li key={domain.id} data-testid="admin-domain" className="bg-white rounded-lg border border-gray-200 p-4 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
                    <span className="font-medium text-gray-900 break-all">{domain.domain}</span>
                    <a
                      href={siteUrl(domain.site.user.username)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {domain.site.user.username}
                    </a>
                    <span className="text-gray-500 break-all">{domain.site.user.email}</span>
                  </div>
                  <p className="text-sm text-gray-800">{domainStatusLine(domain, domainHealth.sync)}</p>
                  <p className="text-sm text-yellow-800">{domainNextStep(domain, domainHealth.sync)}</p>
                  {domain.lastError && <p className="text-sm text-red-600">Last error: {domain.lastError}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">Open reports ({reports.length})</h2>
          {reports.length === 0 ? (
            <p className="text-sm text-gray-500">No open reports.</p>
          ) : (
            <ul className="space-y-3">
              {reports.map((report) => (
                <li key={report.id} data-testid="admin-report" className="bg-white rounded-lg border border-gray-200 p-4 space-y-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
                    <a
                      href={siteUrl(report.site.user.username)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {report.site.user.username}
                    </a>
                    <span className="font-medium text-gray-900">{reasonLabel(report.reason)}</span>
                    <span className="text-gray-500">{report.createdAt.toISOString().replace("T", " ").slice(0, 16)} UTC</span>
                    {report.reporterEmail && <span className="text-gray-500 break-all">from {report.reporterEmail}</span>}
                    {report.site.suspendedAt && <span className="text-red-700">Site suspended</span>}
                  </div>
                  {report.details && <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">{report.details}</p>}
                  <div className="space-x-2">
                    <ResolveReportButton reportId={report.id} />
                    <SuspendToggle siteId={report.site.id} suspended={Boolean(report.site.suspendedAt)} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">Search sites</h2>
          <form method="get" className="flex gap-2">
            <input
              name="q"
              defaultValue={query}
              maxLength={254}
              placeholder="Username or email"
              aria-label="Username or email"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
            />
            <button type="submit" className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">
              Search
            </button>
          </form>
          {results && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <SiteTable sites={results} empty="No sites match." />
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">Newest sites</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <SiteTable sites={newest} empty="No sites yet." />
          </div>
        </section>
      </div>
    </main>
  )
}
