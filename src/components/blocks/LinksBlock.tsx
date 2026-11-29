"use client"

import type { ComponentType, CSSProperties } from "react"
import { LinksBlock as LinksBlockType, LinkItem } from "@/types/blocks"
import { resolveTemplate } from "@/lib/templates"
import {
  Twitter,
  Linkedin,
  Github,
  Instagram,
  Youtube,
  Globe,
  Mail,
  Facebook,
  Link as LinkIcon,
  Plus,
  Trash2,
  GripVertical,
} from "lucide-react"
import { externalLinkProps, focusRing, inkStyle, safeOutboundHref } from "./safe-href"

const ICON_MAP: Record<string, ComponentType<{ className?: string; style?: CSSProperties }>> = {
  twitter: Twitter,
  linkedin: Linkedin,
  github: Github,
  instagram: Instagram,
  youtube: Youtube,
  facebook: Facebook,
  website: Globe,
  email: Mail,
  default: LinkIcon,
}

interface Props {
  block: LinksBlockType
  isEditing?: boolean
  onUpdate?: (data: LinksBlockType["data"]) => void
  primaryColor?: string
  template?: string
  onLinkClick?: (linkId: string) => void
}

const FRAME = {
  modern: "mx-auto flex w-full max-w-sm flex-col gap-4 py-8",
  bold: "flex w-full flex-col gap-2 py-6",
  classic: "mx-auto flex w-full max-w-prose flex-col py-6",
} as const

export function LinksBlock({
  block,
  isEditing,
  onUpdate,
  primaryColor = "#2563eb",
  template,
  onLinkClick,
}: Props) {
  const templateId = resolveTemplate(template)
  const { links } = block.data

  const handleLinkChange = (linkId: string, field: keyof LinkItem, value: string) => {
    onUpdate?.({
      links: links.map((link) => (link.id === linkId ? { ...link, [field]: value } : link)),
    })
  }

  const addLink = () => {
    onUpdate?.({
      links: [...links, { id: crypto.randomUUID(), label: "New Link", url: "", icon: "default" }],
    })
  }

  const removeLink = (linkId: string) => {
    onUpdate?.({ links: links.filter((link) => link.id !== linkId) })
  }

  const rowStyle = {
    color: "var(--gpb-fg, #0f172a)",
    background: templateId === "bold" ? "var(--gpb-surface, transparent)" : "transparent",
    borderColor: `var(--gpb-primary, ${primaryColor})`,
    outlineColor: `var(--gpb-primary, ${primaryColor})`,
    borderRadius: "var(--gpb-radius, 999px)",
  }

  const publicClass =
    templateId === "bold"
      ? `flex w-full min-w-0 items-center gap-3 border-l-8 px-5 py-5 text-2xl font-bold uppercase tracking-wide break-words ${focusRing}`
      : templateId === "classic"
        ? `flex w-full min-w-0 items-center gap-3 border-b py-3 underline-offset-4 break-words ${focusRing}`
        : `flex w-full min-w-0 items-center justify-center gap-3 border-2 px-6 py-4 font-medium break-words ${focusRing}`

  return (
    <div data-links-layout={templateId} className={FRAME[templateId]} style={inkStyle(primaryColor)}>
      <div className={templateId === "modern" ? "space-y-4" : templateId === "bold" ? "space-y-2" : "space-y-0"}>
        {links.map((link) => {
          const Icon = ICON_MAP[link.icon] || ICON_MAP.default
          const href = safeOutboundHref(link.url)

          if (isEditing) {
            return (
              <div key={link.id} className="flex min-w-0 flex-wrap items-center gap-2">
                <GripVertical className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border-2 border-dashed border-gray-300 px-3 py-2">
                  <Icon className="h-5 w-5 shrink-0" style={{ color: primaryColor }} aria-hidden="true" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={link.label}
                      aria-label={`Label for ${link.label || "link"}`}
                      onChange={(event) => handleLinkChange(link.id, "label", event.target.value)}
                      className={`min-w-0 flex-1 border-b border-gray-300 bg-transparent text-sm font-medium ${focusRing}`}
                      placeholder="Label"
                    />
                    <input
                      type="text"
                      value={link.url}
                      aria-label={`URL for ${link.label || "link"}`}
                      onChange={(event) => handleLinkChange(link.id, "url", event.target.value)}
                      className={`min-w-0 flex-1 border-b border-gray-300 bg-transparent text-sm text-gray-500 ${focusRing}`}
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <select
                  value={link.icon}
                  aria-label={`Icon for ${link.label || "link"}`}
                  onChange={(event) => handleLinkChange(link.id, "icon", event.target.value)}
                  className={`rounded border border-gray-300 px-2 py-1 text-sm ${focusRing}`}
                >
                  <option value="twitter">Twitter</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="github">GitHub</option>
                  <option value="instagram">Instagram</option>
                  <option value="youtube">YouTube</option>
                  <option value="facebook">Facebook</option>
                  <option value="website">Website</option>
                  <option value="email">Email</option>
                  <option value="default">Link</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeLink(link.id)}
                  aria-label={`Remove ${link.label || "link"}`}
                  className={`rounded p-1 text-red-500 hover:bg-red-50 ${focusRing}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )
          }

          if (!href) {
            return (
              <p key={link.id} className={`${publicClass} border-transparent`} style={{ color: "var(--gpb-muted, #475569)" }}>
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{link.label}</span>
              </p>
            )
          }

          return (
            <a
              key={link.id}
              href={href}
              className={publicClass}
              style={rowStyle}
              onClick={() => onLinkClick?.(link.id)}
              {...externalLinkProps(href)}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{link.label}</span>
            </a>
          )
        })}
      </div>

      {isEditing && (
        <button
          type="button"
          onClick={addLink}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-2 text-gray-500 hover:border-gray-400 hover:text-gray-600 ${focusRing}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Link
        </button>
      )}
    </div>
  )
}
