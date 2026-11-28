"use client"

import { AboutBlock as AboutBlockType } from "@/types/blocks"
import { resolveTemplate } from "@/lib/templates"
import { PlainText } from "./plain-text"
import { focusRing, inkStyle } from "./safe-href"

interface Props {
  block: AboutBlockType
  isEditing?: boolean
  onUpdate?: (data: AboutBlockType["data"]) => void
  template?: string
}

const FRAME = {
  modern: "mx-auto max-w-2xl py-16 text-center",
  bold: "py-12 text-left",
  classic: "mx-auto max-w-prose border-t py-12 text-left",
} as const

const TITLE = {
  modern: "mb-4 font-medium tracking-wide",
  bold: "mb-4 font-bold uppercase leading-none tracking-tight",
  classic: "mb-4 font-normal",
} as const

export function AboutBlock({ block, isEditing, onUpdate, template }: Props) {
  const templateId = resolveTemplate(template)
  const { title, content } = block.data

  const update = (patch: Partial<AboutBlockType["data"]>) => {
    onUpdate?.({ ...block.data, ...patch })
  }

  return (
    <section
      data-about-layout={templateId}
      className={FRAME[templateId]}
      style={{ ...inkStyle(), borderColor: "var(--gpb-line, #d6d3d1)" }}
    >
      {isEditing ? (
        <input
          type="text"
          value={title}
          aria-label="About title"
          onChange={(event) => update({ title: event.target.value })}
          className={`${TITLE[templateId]} w-full max-w-full border-b-2 border-dashed border-gray-300 bg-transparent text-inherit ${focusRing}`}
          style={{ fontSize: "var(--gpb-section-size, 1.5rem)" }}
          placeholder="Section Title"
        />
      ) : (
        <h2 className={TITLE[templateId]} style={{ fontSize: "var(--gpb-section-size, 1.5rem)" }}>
          {title}
        </h2>
      )}

      {isEditing ? (
        <textarea
          value={content}
          aria-label="About text"
          onChange={(event) => update({ content: event.target.value })}
          className={`min-h-[150px] w-full max-w-full rounded border-2 border-dashed border-gray-300 bg-transparent p-3 text-inherit leading-relaxed ${focusRing}`}
          placeholder="Write about yourself..."
        />
      ) : (
        <PlainText text={content} />
      )}
    </section>
  )
}
