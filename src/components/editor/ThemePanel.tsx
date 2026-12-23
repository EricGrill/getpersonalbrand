"use client"

import { Block, SiteSearchSettings, SiteTheme } from "@/types/blocks"
import { getSearchDefaults, resolveSearchSettings } from "@/lib/search-settings"
import { siteUrl } from "@/lib/site-url"

interface ThemePanelProps {
  theme: SiteTheme
  blocks: Block[]
  username: string
  onUpdate: (theme: SiteTheme) => void
}

const COLOR_PRESETS = [
  { label: "Blue", value: "#2563eb" },
  { label: "Purple", value: "#7c3aed" },
  { label: "Pink", value: "#db2777" },
  { label: "Red", value: "#dc2626" },
  { label: "Orange", value: "#ea580c" },
  { label: "Green", value: "#16a34a" },
  { label: "Teal", value: "#0d9488" },
  { label: "Gray", value: "#4b5563" },
]

const FONT_OPTIONS = [
  { label: "Inter (Modern)", value: "inter" },
  { label: "Georgia (Classic)", value: "georgia" },
  { label: "System UI", value: "system-ui" },
]

export function ThemePanel({ theme, blocks, username, onUpdate }: ThemePanelProps) {
  const defaults = getSearchDefaults(blocks, null, username)
  const search = resolveSearchSettings(theme, blocks, null, username)
  const searchInput = {
    title: theme.search?.title ?? "",
    description: theme.search?.description ?? "",
    showInSearch: theme.search?.showInSearch ?? true,
  }
  const updateSearch = (patch: Partial<SiteSearchSettings>) => {
    onUpdate({ ...theme, search: { ...searchInput, ...patch } })
  }

  return (
    <div className="shrink-0 w-full md:w-80 max-h-[40dvh] md:max-h-none bg-white border-l border-gray-200 p-4 overflow-y-auto">
      <h3 className="font-semibold text-gray-900 mb-4">Site Settings</h3>
      <h4 className="text-sm font-semibold text-gray-800 mb-3">Theme</h4>

      {/* Primary Color */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Primary Color
        </label>
        <div className="grid grid-cols-4 gap-2 mb-2">
          {COLOR_PRESETS.map((color) => (
            <button
              key={color.value}
              onClick={() => onUpdate({ ...theme, primaryColor: color.value })}
              className={`w-full aspect-square rounded-lg border-2 transition-all ${
                theme.primaryColor === color.value
                  ? "border-gray-900 scale-110"
                  : "border-transparent hover:border-gray-300"
              }`}
              style={{ backgroundColor: color.value }}
              title={color.label}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            aria-label="Primary color picker"
            type="color"
            value={theme.primaryColor}
            onChange={(e) => onUpdate({ ...theme, primaryColor: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer"
          />
          <input
            aria-label="Primary color"
            type="text"
            value={theme.primaryColor}
            onChange={(e) => onUpdate({ ...theme, primaryColor: e.target.value })}
            className="min-w-0 flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
          />
        </div>
      </div>

      {/* Font */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Font Family
        </label>
        <select
          aria-label="Font family"
          value={theme.font}
          onChange={(e) => onUpdate({ ...theme, font: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font.value} value={font.value}>
              {font.label}
            </option>
          ))}
        </select>
      </div>

      {/* Template */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Template Style
        </label>
        <div className="space-y-2">
          {["modern", "bold", "classic"].map((template) => (
            <button
              key={template}
              onClick={() => onUpdate({ ...theme, template })}
              className={`w-full px-3 py-2 text-left rounded-lg border transition-colors ${
                theme.template === template
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="font-medium capitalize">{template}</div>
              <div className="text-xs text-gray-500">
                {template === "modern" && "Clean, minimal design"}
                {template === "bold" && "Strong typography, dark accents"}
                {template === "classic" && "Traditional professional look"}
              </div>
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="search-settings-heading" className="border-t border-gray-200 pt-5">
        <h4 id="search-settings-heading" className="text-sm font-semibold text-gray-800 mb-1">Search</h4>
        <p className="text-xs text-gray-500 mb-4">Control how your site appears in search results.</p>

        <div className="mb-4">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label htmlFor="search-title" className="block text-sm font-medium text-gray-700">Search title</label>
            <span className="text-xs text-gray-500">{searchInput.title.length}/60</span>
          </div>
          <input
            id="search-title"
            type="text"
            maxLength={60}
            value={searchInput.title}
            placeholder={defaults.title}
            onChange={(event) => updateSearch({ title: event.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
          <p className="mt-1 text-xs text-gray-500">Leave blank to use your name and headline.</p>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label htmlFor="search-description" className="block text-sm font-medium text-gray-700">Search description</label>
            <span className="text-xs text-gray-500">{searchInput.description.length}/160</span>
          </div>
          <textarea
            id="search-description"
            maxLength={160}
            rows={3}
            value={searchInput.description}
            placeholder={defaults.description}
            onChange={(event) => updateSearch({ description: event.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg resize-y"
          />
          <p className="mt-1 text-xs text-gray-500">Leave blank to use your bio.</p>
        </div>

        <div className="mb-5 rounded-lg border border-gray-200 bg-white p-3 shadow-sm" aria-label="Search result preview">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Search preview</p>
          <p className="truncate text-xs text-gray-600">{siteUrl(username).replace(/^https?:\/\//, "")}</p>
          <p className="mt-1 break-words text-lg leading-snug text-[#1a0dab]">{search.title}</p>
          <p className="mt-1 break-words text-sm leading-snug text-[#4d5156]">{search.description}</p>
        </div>

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-gray-700">Show my site in search engines</p>
            <p className="mt-1 text-xs text-gray-500">New sites stay out of search for their first 24 hours.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Show my site in search engines"
            aria-checked={searchInput.showInSearch}
            onClick={() => updateSearch({ showInSearch: !searchInput.showInSearch })}
            className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${searchInput.showInSearch ? "bg-blue-600" : "bg-gray-300"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${searchInput.showInSearch ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>
        {!searchInput.showInSearch && <p className="mt-2 text-xs text-gray-600">Your site will use noindex,nofollow and stay out of the sitemap. Anyone with your link can still visit it.</p>}
      </section>
    </div>
  )
}
