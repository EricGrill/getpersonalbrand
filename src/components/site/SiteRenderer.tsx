"use client"

import type { CSSProperties } from "react"
import { DM_Sans, Libre_Baskerville, Oswald } from "next/font/google"
import { Block, SiteTheme } from "@/types/blocks"
import { BlockRenderer } from "@/components/blocks"
import { resolveTemplate, templateVars } from "@/lib/templates"

const modernFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

const boldFont = Oswald({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
})

const classicFont = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
})

const FONTS = {
  modern: modernFont,
  bold: boldFont,
  classic: classicFont,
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
      className={`${font.className} min-h-screen w-full max-w-full`}
      style={{
        ...(vars as CSSProperties),
        background: "var(--gpb-bg)",
        color: "var(--gpb-fg)",
        fontFamily: font.style.fontFamily,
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
