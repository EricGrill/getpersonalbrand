"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AnalyticsView, type AnalyticsData } from "./components"

const RANGES = [7, 30, 90] as const

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [days, setDays] = useState<number>(30)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function fetchStats() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(`/api/analytics/stats?days=${days}`)
        if (!response.ok) {
          throw new Error(response.status === 404 ? "Create your site to see analytics." : "Failed to load analytics.")
        }
        const stats = (await response.json()) as AnalyticsData
        if (!cancelled) setData(stats)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load analytics.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchStats()
    return () => {
      cancelled = true
    }
  }, [days])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500">Visits to your public site. Days are in UTC.</p>
        </div>
        <label className="text-sm text-gray-700">
          <span className="sr-only">Date range</span>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
          >
            {RANGES.map((range) => (
              <option key={range} value={range}>
                Last {range} days
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && !data ? (
        <div className="animate-pulse space-y-6" aria-label="Loading analytics">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded" />
            ))}
          </div>
          <div className="h-80 bg-gray-200 rounded" />
        </div>
      ) : error ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <p className="text-gray-700">{error}</p>
          {error.startsWith("Create") && (
            <Link href="/editor" className="mt-3 inline-block text-blue-600 hover:underline">
              Open the editor
            </Link>
          )}
        </div>
      ) : data ? (
        <AnalyticsView data={data} />
      ) : null}
    </div>
  )
}

