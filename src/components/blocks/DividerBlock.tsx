"use client"

import { DividerBlock as DividerBlockType } from "@/types/blocks"
import { resolveTemplate } from "@/lib/templates"
import { focusRing } from "./safe-href"

interface Props {
  block: DividerBlockType
  isEditing?: boolean
  onUpdate?: (data: DividerBlockType["data"]) => void
  primaryColor?: string
  template?: string
}

export function DividerBlock({
  block,
  isEditing,
  onUpdate,
  primaryColor = "#2563eb",
  template,
}: Props) {
  const templateId = resolveTemplate(template)
  const { style } = block.data
  const accent = `var(--gpb-primary, ${primaryColor})`
  const line = "var(--gpb-line, #e2e8f0)"

  const renderDivider = () => {
    if (style === "line") {
      const thickness = templateId === "bold" ? "h-1" : "h-px"
      return (
        <div className={templateId === "modern" ? "py-10" : "py-6"}>
          <div className={`${thickness} w-full`} style={{ background: templateId === "classic" ? line : accent }} />
        </div>
      )
    }
    if (style === "dots") {
      const dot = templateId === "bold" ? "h-3 w-3" : "h-1.5 w-1.5"
      return (
        <div className="flex justify-center gap-3 py-8">
          {[1, 2, 3].map((dotIndex) => (
            <div key={dotIndex} className={`${dot} rounded-full`} style={{ background: accent }} />
          ))}
        </div>
      )
    }
    return <div className={templateId === "modern" ? "py-16" : templateId === "bold" ? "py-8" : "py-6"} />
  }

  if (isEditing) {
    return (
      <div data-divider-layout={templateId} className="px-4 py-4">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-lg border-2 border-dashed border-gray-300 p-3">
          <span className="text-sm text-gray-500">Divider style:</span>
          <select
            value={style}
            aria-label="Divider style"
            onChange={(event) =>
              onUpdate?.({ style: event.target.value as DividerBlockType["data"]["style"] })
            }
            className={`rounded border border-gray-300 px-2 py-1 text-sm ${focusRing}`}
          >
            <option value="space">Space</option>
            <option value="line">Line</option>
            <option value="dots">Dots</option>
          </select>
        </div>
      </div>
    )
  }

  return <div data-divider-layout={templateId}>{renderDivider()}</div>
}
