"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bookmark, Check, Loader2, X } from "lucide-react"
import type { FoundName, NameResults } from "@/lib/name-finder"
import { openComDomain, registerHref, trackDoorEvent } from "@/lib/name-finder/door-pick"
import type { NameStyle } from "@/lib/name-finder/names"

const STYLES: { value: NameStyle; label: string }[] = [
  { value: "any", label: "Any style" },
  { value: "invented", label: "Made-up word" },
  { value: "descriptive", label: "Says what it is" },
  { value: "personal", label: "Uses my own name" },
]
const SAVED_KEY = "gpb-saved-names"
const STATUS_TEXT = { available: "looks open", taken: "taken", unknown: "could not check" }

function loadSaved(): FoundName[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]")
    return Array.isArray(value) ? value.filter((item) => item?.slug && Array.isArray(item.domains)) : []
  } catch {
    return []
  }
}

export function NameFinder({ signedIn }: { signedIn: boolean }) {
  const [description, setDescription] = useState("")
  const [style, setStyle] = useState<NameStyle>("any")
  const [results, setResults] = useState<NameResults | null>(null)
  const [shown, setShown] = useState<string[]>([])
  const [searched, setSearched] = useState("")
  const [saved, setSaved] = useState<FoundName[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Saved names live only in this browser, so read them after the first render.
  useEffect(() => setSaved(loadSaved()), [])

  const openComShown = Boolean(
    results?.names.some((item) => openComDomain(item)) || saved.some((item) => openComDomain(item)),
  )
  useEffect(() => {
    if (openComShown) trackDoorEvent("open_com_shown")
  }, [openComShown])

  async function search(like?: string) {
    setLoading(true)
    setError(null)
    const avoid = description === searched ? shown.slice(-100) : []
    try {
      const response = await fetch("/api/names", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, style, like, avoid }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok || !body) throw new Error(body?.error ?? "Could not find names. Please try again.")
      setResults(body)
      setShown([...avoid, ...body.names.map((item: FoundName) => item.slug)])
      setSearched(description)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not find names. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  function toggleSaved(item: FoundName) {
    const next = saved.some((other) => other.slug === item.slug)
      ? saved.filter((other) => other.slug !== item.slug)
      : [...saved, item]
    setSaved(next)
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    } catch {
      // Private browsing can refuse storage; the list still works until the page closes.
    }
  }

  const row = (item: FoundName) => (
    <NameRow
      key={item.slug}
      item={item}
      saved={saved.some((other) => other.slug === item.slug)}
      signedIn={signedIn}
      busy={loading || description.trim().length < 3}
      onSave={() => toggleSaved(item)}
      onMore={() => search(item.name)}
    />
  )

  return (
    <>
      <form
        className="mt-9 rounded-3xl border border-[#173f35]/10 bg-white p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault()
          void search()
        }}
      >
        <label htmlFor="names-description" className="text-sm font-extrabold">What are you naming?</label>
        <textarea
          id="names-description"
          required
          minLength={3}
          maxLength={500}
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Mobile dog grooming in Lancaster. Friendly, not fancy."
          className="mt-2 w-full rounded-xl border border-[#173f35]/20 px-4 py-3 text-base placeholder:text-[#62766d]"
        />
        <fieldset className="mt-4">
          <legend className="text-sm font-extrabold">Style</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {STYLES.map((option) => (
              <label
                key={option.value}
                className="cursor-pointer rounded-full border border-[#173f35]/20 px-4 py-2 text-sm font-semibold focus-within:outline-2 focus-within:outline-offset-2 has-checked:border-[#173f35] has-checked:bg-[#173f35] has-checked:text-white"
              >
                <input
                  type="radio"
                  name="style"
                  className="sr-only"
                  checked={style === option.value}
                  onChange={() => setStyle(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          {style === "personal" && <p className="mt-2 text-sm text-[#62766d]">Include your name in the box above.</p>}
        </fieldset>
        <button
          type="submit"
          disabled={loading}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#173f35] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#24594b] disabled:opacity-60"
        >
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {loading ? "Finding names and checking domains" : results && description === searched ? "Find more names" : "Find names"}
        </button>
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
      </form>

      {results && (
        <section aria-labelledby="names-results" className="mt-10">
          <h2 id="names-results" className="text-2xl font-extrabold tracking-[-0.035em]">Ideas</h2>
          {results.source === "basic" && results.names.length > 0 && (
            <p className="mt-2 text-sm text-[#62766d]">Our AI is resting right now, so these are simple word combinations.</p>
          )}
          {results.names.length ? (
            <ul className="mt-4 divide-y divide-[#173f35]/10 border-y border-[#173f35]/10">{results.names.map(row)}</ul>
          ) : (
            <p className="mt-3 text-sm text-[#62766d]">No new names this time. Add a few more details and try again.</p>
          )}
          <p className="mt-3 text-xs leading-5 text-[#62766d]">
            &ldquo;Looks open&rdquo; means the domain registry has no owner on record. Some open names cost extra, and we do not
            check trademarks, so search for the name before you commit to it.
          </p>
        </section>
      )}

      {saved.length > 0 && (
        <section aria-labelledby="names-saved" className="mt-12">
          <h2 id="names-saved" className="text-2xl font-extrabold tracking-[-0.035em]">Saved names</h2>
          <p className="mt-2 text-sm text-[#62766d]">Kept in this browser only.</p>
          <ul className="mt-4 divide-y divide-[#173f35]/10 border-y border-[#173f35]/10">{saved.map(row)}</ul>
        </section>
      )}
    </>
  )
}

function NameRow({ item, saved, signedIn, busy, onSave, onMore }: {
  item: FoundName
  saved: boolean
  signedIn: boolean
  busy: boolean
  onSave: () => void
  onMore: () => void
}) {
  const openCom = openComDomain(item)
  return (
    <li className="grid gap-4 py-5 sm:grid-cols-[1fr_auto] sm:items-start">
      <div>
        <h3 className="text-xl font-extrabold tracking-[-0.03em]">{item.name}</h3>
        {item.reason && <p className="mt-1 text-sm leading-6 text-[#62766d]">{item.reason}</p>}
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          {item.domains.map(({ domain, status }) => (
            <li
              key={domain}
              className={`inline-flex items-center gap-1 ${status === "available" ? "font-bold text-[#1d6b4f]" : "text-[#62766d]"}`}
            >
              {status === "available" && <Check className="size-4" aria-hidden="true" />}
              {status === "taken" && <X className="size-4" aria-hidden="true" />}
              <span className={status === "taken" ? "line-through" : ""}>{domain}</span>
              <span className={status === "unknown" ? "" : "sr-only"}>({STATUS_TEXT[status]})</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <button
          type="button"
          aria-pressed={saved}
          aria-label={`Save ${item.name}`}
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#173f35]/20 px-3.5 py-2 hover:bg-[#173f35]/5"
        >
          <Bookmark className={`size-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
          {saved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onMore}
          aria-label={`More names like ${item.name}`}
          className="rounded-full border border-[#173f35]/20 px-3.5 py-2 hover:bg-[#173f35]/5 disabled:opacity-50"
        >
          More like this
        </button>
        {!signedIn && openCom && (
          <Link
            href={registerHref(item.slug, openCom)}
            aria-label={`Use ${openCom} for my free site`}
            className="rounded-full bg-[#173f35] px-3.5 py-2 text-white hover:bg-[#24594b]"
            onClick={() => trackDoorEvent("use_domain_click", openCom)}
          >
            Use {openCom} for my free site
          </Link>
        )}
        {!signedIn && (
          <Link
            href={registerHref(item.slug)}
            aria-label={`Start a site as ${item.name}`}
            className="rounded-full bg-[#d8ff8d] px-3.5 py-2 hover:bg-[#c9f570]"
          >
            Start my site
          </Link>
        )}
      </div>
    </li>
  )
}
