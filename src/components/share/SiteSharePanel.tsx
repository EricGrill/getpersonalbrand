"use client"

import { useMemo, useState } from "react"
import { withoutTrackingParams } from "@/lib/site-url"
import { downloadBlob, qrModules, qrPngBlob, qrSvg } from "@/lib/qr-code"

interface SiteSharePanelProps {
  url: string
  variant?: "full" | "compact"
}

export function SiteSharePanel({ url, variant = "full" }: SiteSharePanelProps) {
  const canonical = withoutTrackingParams(url)
  const svg = useMemo(() => qrSvg(canonical), [canonical])
  const qr = useMemo(() => qrModules(canonical), [canonical])
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const copyLink = async () => {
    setError(null)
    try {
      await navigator.clipboard.writeText(canonical)
      setCopied(true)
    } catch {
      setError("Could not copy the link. Copy it from the address instead.")
    }
  }

  const downloadSvg = () => {
    setError(null)
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "site-qr.svg")
  }

  const downloadPng = async () => {
    setError(null)
    try {
      downloadBlob(await qrPngBlob(canonical), "site-qr.png")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not download the QR code.")
    }
  }

  if (variant === "compact") {
    return (
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <a href={canonical} target="_blank" rel="noopener noreferrer" className="truncate text-sm text-blue-700 hover:underline">
          {canonical}
        </a>
        <button type="button" onClick={() => void copyLink()} className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-700">
          {copied ? "Copied" : "Copy link"}
        </button>
        {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-4 text-left">
      <p className="break-all text-center text-base font-medium text-gray-900">{canonical}</p>
      <div className="flex justify-center">
        <svg
          role="img"
          aria-label={`QR code for ${canonical}`}
          viewBox={`0 0 ${qr.size + 8} ${qr.size + 8}`}
          className="h-40 w-40 rounded-lg border border-gray-200 bg-white p-2"
          shapeRendering="crispEdges"
        >
          <rect width={qr.size + 8} height={qr.size + 8} fill="#ffffff" />
          {qr.dark.flatMap((row, y) => row.flatMap((isDark, x) => isDark
            ? [<rect key={`${x}-${y}`} x={x + 4} y={y + 4} width={1} height={1} fill="#111827" />]
            : []))}
        </svg>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => void copyLink()} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
          {copied ? "Copied" : "Copy link"}
        </button>
        <a href={canonical} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-gray-100 px-4 py-2 text-gray-800">
          Open
        </a>
        <button type="button" onClick={() => void downloadPng()} className="rounded-lg bg-gray-100 px-4 py-2 text-gray-800">
          Download QR (PNG)
        </button>
        <button type="button" onClick={downloadSvg} className="rounded-lg bg-gray-100 px-4 py-2 text-gray-800">
          Download QR (SVG)
        </button>
      </div>
      {error && <p role="alert" className="text-center text-sm text-red-700">{error}</p>}
    </div>
  )
}
