"use client"

import { HeroBlock as HeroBlockType } from "@/types/blocks"
import { resolveTemplate } from "@/lib/templates"
import { ImageField } from "@/components/ui/ImageField"
import { User } from "lucide-react"
import { focusRing, inkStyle, safeImageSrc } from "./safe-href"

interface Props {
  block: HeroBlockType
  isEditing?: boolean
  onUpdate?: (data: HeroBlockType["data"]) => void
  primaryColor?: string
  template?: string
}

const LAYOUT = {
  modern: {
    section: "flex flex-col items-center gap-6 py-16 text-center sm:py-24",
    photo: "h-32 w-32 rounded-full object-cover",
    title: "max-w-full break-words font-semibold tracking-tight",
    headline: "max-w-xl text-xl",
    bio: "max-w-xl text-base leading-relaxed",
  },
  bold: {
    section: "flex flex-col items-start gap-6 py-12 text-left sm:py-20",
    photo: "aspect-[16/9] w-full max-w-full rounded-none object-cover",
    title: "max-w-full break-words font-bold uppercase leading-none tracking-tight",
    headline: "max-w-3xl text-2xl font-medium uppercase tracking-wide sm:text-3xl",
    bio: "max-w-3xl text-lg leading-snug sm:text-xl",
  },
  classic: {
    section: "flex flex-col items-start gap-6 border-b py-12 text-left sm:flex-row sm:items-start",
    photo: "h-24 w-24 shrink-0 rounded-sm object-cover",
    title: "max-w-full break-words font-normal",
    headline: "text-lg italic",
    bio: "max-w-prose text-base leading-relaxed",
  },
} as const

export function HeroBlock({
  block,
  isEditing,
  onUpdate,
  primaryColor = "#2563eb",
  template,
}: Props) {
  const templateId = resolveTemplate(template)
  const layout = LAYOUT[templateId]
  const { name, headline, bio, imageUrl } = block.data
  const photo = safeImageSrc(imageUrl)

  const update = (patch: Partial<HeroBlockType["data"]>) => {
    onUpdate?.({ ...block.data, ...patch })
  }

  const fieldClass = `w-full max-w-full bg-transparent text-inherit ${focusRing}`

  return (
    <header
      data-hero-layout={templateId}
      className={layout.section}
      style={{ ...inkStyle(primaryColor), borderColor: "var(--gpb-line, #d6d3d1)" }}
    >
      <div className={templateId === "classic" ? "shrink-0" : "w-full max-w-full"}>
        {photo ? (
          // User-supplied photos are remote URLs, same as the existing hero image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt={name.trim() || "Profile photo"}
            className={`${layout.photo} mx-auto max-w-full`}
          />
        ) : (
          <div
            className={`${layout.photo} mx-auto flex items-center justify-center`}
            style={{ background: "var(--gpb-surface, #f1f5f9)" }}
          >
            <User className="h-12 w-12" style={{ color: `var(--gpb-primary, ${primaryColor})` }} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className={`min-w-0 ${templateId === "modern" ? "flex flex-col items-center" : "flex flex-col items-start"}`}>
        {isEditing ? (
          <input
            type="text"
            value={name}
            aria-label="Hero name"
            onChange={(event) => update({ name: event.target.value })}
            className={`${fieldClass} ${layout.title} border-b-2 border-dashed border-gray-300`}
            style={{ fontSize: "var(--gpb-heading-size, 2.5rem)" }}
            placeholder="Your Name"
          />
        ) : (
          <h1 className={layout.title} style={{ fontSize: "var(--gpb-heading-size, 2.5rem)" }}>
            {name}
          </h1>
        )}

        {isEditing ? (
          <input
            type="text"
            value={headline}
            aria-label="Headline"
            onChange={(event) => update({ headline: event.target.value })}
            className={`${fieldClass} ${layout.headline} mt-3 border-b border-dashed border-gray-300`}
            placeholder="Your Headline"
          />
        ) : (
          <p className={`${layout.headline} mt-3`} style={{ color: "var(--gpb-muted, #475569)" }}>
            {headline}
          </p>
        )}

        {isEditing ? (
          <textarea
            value={bio}
            aria-label="Bio"
            onChange={(event) => update({ bio: event.target.value })}
            className={`${fieldClass} ${layout.bio} mt-4 rounded border-2 border-dashed border-gray-300 p-2`}
            placeholder="Tell your story here..."
            rows={3}
          />
        ) : (
          <p className={`${layout.bio} mt-4`} style={{ color: "var(--gpb-muted, #475569)" }}>
            {bio}
          </p>
        )}

        {isEditing && (
          <div className="mt-6 w-full max-w-md text-left">
            <ImageField
              label="Profile photo"
              value={imageUrl}
              onChange={(url) => update({ imageUrl: url })}
            />
          </div>
        )}
      </div>
    </header>
  )
}
