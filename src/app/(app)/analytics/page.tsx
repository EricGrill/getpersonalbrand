"use client"

import { useEffect, useState } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Eye, Globe, MousePointer, Users } from "lucide-react"
import type { SiteStats } from "@/lib/analytics/stats"

const BAR_COLOR = "#2563eb"

type LoadState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; stats: SiteStats }

function formatDay(value: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", ...options })
}

function percent(count: number, total: number) {
  return total > 0 ? `${Math.round((count / total) * 100)}%` : "0%"
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Icon className="w-4 h-4" aria-hidden />
        {label}
      </div>
      <div className="mt-2 text-3xl font-bold text-gray-900 truncate" title={value}>
        {value}
      </div>
    </div>
  )
}

function CountTable({
  title,
  keyHeader,
  rows,
  total,
  empty,
}: {
  title: string
  keyHeader: string
  rows: { key: string; label: string; count: number }[]
  total: number
  empty: string
}) {
  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-500">{empty}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="font-medium pb-2">{keyHeader}</th>
              <th className="font-medium pb-2 text-right">Views</th>
              <th className="font-medium pb-2 text-right w-16">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-gray-100">
                <td className="py-2 text-gray-900">{row.label}</td>
                <td className="py-2 text-right tabular-nums text-gray-900">{row.count.toLocaleString()}</td>
                <td className="py-2 text-right tabular-nums text-gray-500">{percent(row.count, total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30)
  const [state, setState] = useState<LoadState>({ kind: "loading" })

  useEffect(() => {
    let cancelled = false
    async function fetchStats() {
      setState({ kind: "loading" })
      try {
        const response = await fetch(`/api/analytics/stats?days=${days}`)
        if (cancelled) return
        if (response.status === 404) {
          setState({ kind: "error", message: "Create your site to start collecting analytics." })
        } else if (!response.ok) {
          setState({ kind: "error", message: "Failed to load analytics. Please try again." })
        } else {
          setState({ kind: "ready", stats: (await response.json()) as SiteStats })
        }
      } catch {
        if (!cancelled) setState({ kind: "error", message: "Failed to load analytics. Please try again." })
      }
    }
    fetchStats()
    return () => {
      cancelled = true
    }
  }, [days])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <label className="sr-only" htmlFor="analytics-range">
          Date range
        </label>
        <select
          id="analytics-range"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {state.kind === "loading" && (
        <div className="animate-pulse space-y-6" aria-label="Loading analytics">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded" />
            ))}
          </div>
          <div className="h-80 bg-gray-200 rounded" />
        </div>
      )}

      {state.kind === "error" && <p className="text-gray-500">{state.message}</p>}

      {state.kind === "ready" && <StatsView stats={state.stats} />}
    </div>
  )
}

function StatsView({ stats }: { stats: SiteStats }) {
  const { totals } = stats
  const topReferrer = stats.referrers[0]?.source ?? "None yet"

  if (totals.views === 0 && totals.clicks === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <Eye className="w-10 h-10 text-gray-300 mx-auto mb-4" aria-hidden />
        <h2 className="text-lg font-semibold text-gray-900">No visits in the last {stats.days} days</h2>
        <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
          Publish your site and share its link. Views, visitors and link clicks appear here as soon as people
          visit. We count visits without cookies and never store IP addresses.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Eye} label="Page views" value={totals.views.toLocaleString()} />
        <StatCard icon={Users} label="Unique visitors" value={totals.uniqueVisitors.toLocaleString()} />
        <StatCard icon={MousePointer} label="Link clicks" value={totals.clicks.toLocaleString()} />
        <StatCard icon={Globe} label="Top referrer" value={topReferrer} />
      </div>

      <section className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Page views per day</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.timeSeries} barCategoryGap={2}>
              <CartesianGrid vertical={false} stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={{ stroke: "#d1d5db" }}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                minTickGap={24}
                tickFormatter={(value: string) => formatDay(value, { month: "short", day: "numeric" })}
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} width={36} />
              <Tooltip
                cursor={{ fill: "#f3f4f6" }}
                labelFormatter={(value) => formatDay(String(value), { weekday: "long", month: "long", day: "numeric" })}
                formatter={(value, name) => [Number(value).toLocaleString(), name === "views" ? "Page views" : String(name)]}
              />
              <Bar dataKey="views" name="views" fill={BAR_COLOR} radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Top links</h2>
        {stats.topLinks.length === 0 ? (
          <p className="text-sm text-gray-500">No link clicks in this period.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="font-medium pb-2">Link</th>
                <th className="font-medium pb-2">URL</th>
                <th className="font-medium pb-2 text-right">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {stats.topLinks.map((link) => (
                <tr key={link.linkId} className="border-t border-gray-100">
                  <td className="py-2 font-medium text-gray-900">{link.label}</td>
                  <td className="py-2 text-gray-500 max-w-xs truncate" title={link.url}>
                    {link.url || "—"}
                  </td>
                  <td className="py-2 text-right tabular-nums text-gray-900">{link.clicks.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <CountTable
          title="Top referrers"
          keyHeader="Source"
          rows={stats.referrers.map((r) => ({ key: r.source, label: r.source, count: r.count }))}
          total={totals.views}
          empty="No referrer data yet."
        />
        <CountTable
          title="Devices"
          keyHeader="Device"
          rows={stats.devices.map((d) => ({ key: d.device, label: d.device.charAt(0).toUpperCase() + d.device.slice(1), count: d.count }))}
          total={totals.views}
          empty="No device data yet."
        />
        <CountTable
          title="Countries"
          keyHeader="Country"
          rows={stats.countries.map((c) => ({ key: c.country, label: countryName(c.country), count: c.count }))}
          total={totals.views}
          empty="No country data yet."
        />
      </div>
    </>
  )
}

function countryName(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return code
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code
  } catch {
    return code
  }
}
