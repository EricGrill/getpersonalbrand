// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { SiteRenderer } from "./SiteRenderer"
import type { Block, SiteTheme } from "@/types/blocks"

vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ className: "font-modern", style: { fontFamily: "DM Sans, sans-serif" } }),
  Oswald: () => ({ className: "font-bold", style: { fontFamily: "Oswald, sans-serif" } }),
  Libre_Baskerville: () => ({
    className: "font-classic",
    style: { fontFamily: "Libre Baskerville, serif" },
  }),
}))

afterEach(cleanup)

const savedBlocks: Block[] = [
  {
    id: "hero-1",
    type: "hero",
    data: {
      name: "Ada Lovelace",
      headline: "Mathematician",
      bio: "First programmer.",
      imageUrl: "https://example.com/ada.png",
    },
  },
  {
    id: "about-1",
    type: "about",
    data: { title: "About", content: "A saved biography.\n\nSecond paragraph." },
  },
  {
    id: "links-1",
    type: "links",
    data: { links: [{ id: "l1", label: "Website", url: "https://example.com", icon: "website" }] },
  },
  {
    id: "portfolio-1",
    type: "portfolio",
    data: {
      title: "Work",
      projects: [
        {
          id: "p1",
          title: "Engine",
          description: "Analytical engine",
          imageUrl: null,
          url: "https://example.com/engine",
        },
      ],
    },
  },
  {
    id: "divider-1",
    type: "divider",
    data: { style: "line" },
  },
  {
    id: "contact-1",
    type: "contact",
    data: { title: "Contact", email: "ada@example.com", calendarUrl: null, showForm: false },
  },
]

function theme(template: string, primaryColor: string): SiteTheme {
  return { primaryColor, font: "inter", template }
}

function lin(channel: number) {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const n = hex.replace("#", "")
    const r = parseInt(n.slice(0, 2), 16)
    const g = parseInt(n.slice(2, 4), 16)
    const bl = parseInt(n.slice(4, 6), 16)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl)
  }
  const hi = Math.max(lum(a), lum(b))
  const lo = Math.min(lum(a), lum(b))
  return (hi + 0.05) / (lo + 0.05)
}

describe("SiteRenderer templates", () => {
  it("renders one saved page differently in modern, bold and classic", () => {
    const { container, rerender } = render(
      <SiteRenderer blocks={savedBlocks} theme={theme("modern", "#2563eb")} />,
    )

    const root = () => container.querySelector("[data-template]") as HTMLElement | null
    expect(root()?.dataset.template).toBe("modern")
    expect(root()?.className).toContain("font-modern")
    const modernBg = root()?.style.getPropertyValue("--gpb-bg")
    const modernHero = container.querySelector("[data-hero-layout]")?.getAttribute("data-hero-layout")

    rerender(<SiteRenderer blocks={savedBlocks} theme={theme("bold", "#7c3aed")} />)
    expect(root()?.dataset.template).toBe("bold")
    expect(root()?.className).toContain("font-bold")
    const boldBg = root()?.style.getPropertyValue("--gpb-bg")
    const boldHero = container.querySelector("[data-hero-layout]")?.getAttribute("data-hero-layout")

    rerender(<SiteRenderer blocks={savedBlocks} theme={theme("classic", "#0d9488")} />)
    expect(root()?.dataset.template).toBe("classic")
    expect(root()?.className).toContain("font-classic")
    const classicBg = root()?.style.getPropertyValue("--gpb-bg")
    const classicHero = container.querySelector("[data-hero-layout]")?.getAttribute("data-hero-layout")

    expect(new Set([modernBg, boldBg, classicBg]).size).toBe(3)
    expect(new Set([modernHero, boldHero, classicHero]).size).toBe(3)
    expect(screen.getByRole("heading", { level: 1, name: "Ada Lovelace" })).toBeTruthy()
    expect(screen.getByRole("link", { name: /website/i }).getAttribute("rel")).toBe("noopener noreferrer")

    const headings = screen.getAllByRole("heading").map((heading) => heading.tagName)
    expect(headings).toEqual(["H1", "H2", "H2", "H3", "H2"])
  })

  it("keeps an unknown template on the modern surface so older sites still render", () => {
    const { container } = render(
      <SiteRenderer blocks={savedBlocks} theme={theme("vintage", "#2563eb")} />,
    )
    const root = container.querySelector("[data-template]") as HTMLElement
    expect(root.dataset.template).toBe("modern")
    expect(screen.getByRole("heading", { level: 1, name: "Ada Lovelace" })).toBeTruthy()
  })

  it("meets AA contrast for each template default colour", () => {
    const cases = [
      ["modern", "#2563eb"],
      ["bold", "#7c3aed"],
      ["classic", "#0d9488"],
    ] as const

    for (const [template, primary] of cases) {
      const { container, unmount } = render(
        <SiteRenderer blocks={savedBlocks} theme={theme(template, primary)} />,
      )
      const root = container.querySelector("[data-template]") as HTMLElement
      const bg = root.style.getPropertyValue("--gpb-bg")
      const fg = root.style.getPropertyValue("--gpb-fg")
      const muted = root.style.getPropertyValue("--gpb-muted")
      const buttonBg = root.style.getPropertyValue("--gpb-button-bg")
      const buttonFg = root.style.getPropertyValue("--gpb-button-fg")
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(buttonFg, buttonBg)).toBeGreaterThanOrEqual(4.5)
      expect(root.style.getPropertyValue("--gpb-primary")).toBe(primary)
      unmount()
    }
  })
})
