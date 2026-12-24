"use client"

import type { CSSProperties } from "react"
import { Block, SiteTheme } from "@/types/blocks"
import { BlockRenderer } from "@/components/blocks"
import { resolveTemplate, templateVars } from "@/lib/templates"

// The font files ship with the app; src/app/layout.tsx loads them.
const FONTS = {
  modern: '"DM Sans Variable", Arial, sans-serif',
  bold: '"Oswald Variable", Arial, sans-serif',
  classic: '"Libre Baskerville Variable", Georgia, serif',
}

interface SiteRendererProps {
  blocks: Block[]
  theme: SiteTheme
  onLinkClick?: (linkId: string) => void
  siteId?: string
}

export function SiteRenderer({ blocks, theme, onLinkClick, siteId }: SiteRendererProps) {
  const template = resolveTemplate(theme?.template)
  const font = FONTS[template]
  const primaryColor = theme?.primaryColor || "#2563eb"
  const vars = templateVars(template, primaryColor)

  return (
    <div
      data-template={template}
      className="min-h-screen w-full max-w-full"
      style={{
        ...(vars as CSSProperties),
        background: "var(--gpb-bg)",
        color: "var(--gpb-fg)",
        fontFamily: font,
      }}
    >
      <main
        className="mx-auto w-full min-w-0 max-w-full px-4 py-8 sm:py-12"
        style={{ maxWidth: "var(--gpb-measure)" }}
      >
        {blocks.map((block) => (
          <BlockRenderer
            key={block.id}
            block={block}
            isEditing={false}
            primaryColor={primaryColor}
            template={template}
            siteId={siteId}
            onLinkClick={onLinkClick}
          />
        ))}
      </main>
    </div>
  )
}
