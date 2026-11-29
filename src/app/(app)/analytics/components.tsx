"use client"


import Link from "next/link"
import type { ComponentType, ReactNode } from "react"
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { BarChart3, Eye, Globe, MousePointer, Users } from "lucide-react"

export interface AnalyticsData {
  range: { days: number; from: string; to: string }
  totals: { views: number; uniqueVisitors: number; clicks: number }
  topReferrer: { source: string; count: number } | null
  timeSeries: { date: string; views: number; visitors: number }[]
  referrers: { source: string; count: number }[]
  topLinks: { linkId: string; label: string | null; url: string | null; clicks: number }[]
  devices: { device: string; count: number }[]
  countries: { country: string; count: number }[]
  published: boolean
}

const shortDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const longDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })

const countryName = (code: string) => {
  if (!/^[A-Z]{2}$/.test(code)) return code
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code
  } catch {
    return code
  }
}

const TONES = {
  blue: "bg-blue-100 text-blue-600",
  violet: "bg-violet-100 text-violet-600",
  green: "bg-green-100 text-green-600",
  orange: "bg-orange-100 text-orange-600",
} as const

export function StatCard({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: ComponentType<{ className?: string }>
  tone: keyof typeof TONES
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 shrink-0 rounded-lg flex items-center justify-center ${TONES[tone]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <div className="text-sm text-gray-500">{label}</div>
          <div className="text-2xl font-bold text-gray-900 truncate" title={value}>
            {value}
          </div>
          {hint && <div className="text-xs text-gray-400 truncate">{hint}</div>}
        </div>
      </div>
    </div>
  )
}

export function StatsTable({
  title,
  columns,
  rows,
  empty,
}: {
  title: string
  columns: [string, string]
  rows: { key: string; cells: [ReactNode, ReactNode] }[]
  empty: string
}) {
  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-gray-500 text-sm">{empty}</p>
      ) : (
        <table className="w-full table-fixed text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100">
              <th scope="col" className="py-2 font-medium">{columns[0]}</th>
              <th scope="col" className="py-2 font-medium text-right w-24">{columns[1]}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-gray-50 last:border-0">
                <td className="py-2 pr-4 text-gray-900 truncate">{row.cells[0]}</td>
                <td className="py-2 text-right tabular-nums text-gray-700">{row.cells[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export function AnalyticsEmptyState({ published, days }: { published: boolean; days: number }) {
  return (
    <section className="bg-white rounded-lg border border-dashed border-gray-300 p-10 text-center">
      <BarChart3 className="w-10 h-10 mx-auto text-gray-300" aria-hidden />
      <h2 className="mt-4 text-lg font-semibold text-gray-900">No visits in the last {days} days</h2>
      <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
        {published
          ? "Share your site link and views, visitors and clicks will show up here. Bots and repeated hits are not counted."
          : "Your site is not published yet. Publish it and share the link to start seeing visits."}
      </p>
      <Link
        href={published ? "/dashboard" : "/editor"}
        className="mt-6 inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
      >
        {published ? "Get your site link" : "Open the editor"}
      </Link>
    </section>
  )
}

export function AnalyticsView({ data }: { data: AnalyticsData }) {
  const empty = data.totals.views === 0 && data.totals.clicks === 0

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Eye} tone="blue" label="Page views" value={data.totals.views.toLocaleString()} />
        <StatCard
          icon={Users}
          tone="violet"
          label="Unique visitors"
          value={data.totals.uniqueVisitors.toLocaleString()}
          hint="Counted once per visitor per day"
        />
        <StatCard icon={MousePointer} tone="green" label="Link clicks" value={data.totals.clicks.toLocaleString()} />
        <StatCard
          icon={Globe}
          tone="orange"
          label="Top referrer"
          value={data.topReferrer?.source ?? "None yet"}
          hint={data.topReferrer ? `${data.topReferrer.count.toLocaleString()} views` : "No other site has sent visits"}
        />
      </div>

      {empty ? (
        <AnalyticsEmptyState published={data.published} days={data.range.days} />
      ) : (
        <>
          <section className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-gray-400" aria-hidden />
              Views over time
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data.timeSeries}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 12, fill: "#6b7280" }} minTickGap={16} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} width={40} />
                  <Tooltip labelFormatter={(value) => longDate(String(value))} />
                  <Legend />
                  <Bar dataKey="views" name="Page views" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Line
                    dataKey="visitors"
                    name="Unique visitors"
                    type="monotone"
                    stroke="#7c3aed"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <StatsTable
              title="Top links"
              empty="No link clicks in this period"
              columns={["Link", "Clicks"]}
              rows={data.topLinks.map((link) => ({
                key: link.linkId,
                cells: [
                  <div key="label" className="min-w-0">
                    <div className="font-medium text-gray-900 truncate">{link.label ?? "Removed link"}</div>
                    <div className="text-xs text-gray-500 truncate">{link.url || "No longer on your site"}</div>
                  </div>,
                  link.clicks.toLocaleString(),
                ],
              }))}
            />
            <StatsTable
              title="Top referrers"
              empty="No referrer data in this period"
              columns={["Source", "Views"]}
              rows={data.referrers.map((ref) => ({ key: ref.source, cells: [ref.source, ref.count.toLocaleString()] }))}
            />
            <StatsTable
              title="Devices"
              empty="No device data in this period"
              columns={["Device", "Views"]}
              rows={data.devices.map((d) => ({
                key: d.device,
                cells: [<span key="d" className="capitalize">{d.device}</span>, d.count.toLocaleString()],
              }))}
            />
            <StatsTable
              title="Countries"
              empty="No country data in this period"
              columns={["Country", "Views"]}
              rows={data.countries.map((c) => ({ key: c.country, cells: [countryName(c.country), c.count.toLocaleString()] }))}
            />
          </div>
        </>
      )}
    </>
  )
}
