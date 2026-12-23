import { Block, SiteTheme } from "@/types/blocks"

export interface Template {
  id: string
  name: string
  description: string
  preview: string // Screenshot of the published fictional example
  theme: SiteTheme
  blocks: Block[]
}

export const TEMPLATES: Template[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean, minimal design with lots of white space",
    preview: "/templates/modern.png",
    theme: {
      primaryColor: "#2563eb",
      font: "inter",
      template: "modern",
    },
    blocks: [
      {
        id: "hero-1",
        type: "hero",
        data: {
          name: "Your Name",
          headline: "What you do best",
          bio: "A brief introduction about yourself and what makes you unique. Share your passion and what drives you.",
          imageUrl: null,
        },
      },
      {
        id: "links-1",
        type: "links",
        data: {
          links: [
            { id: "l1", label: "Twitter", url: "", icon: "twitter" },
            { id: "l2", label: "LinkedIn", url: "", icon: "linkedin" },
            { id: "l3", label: "GitHub", url: "", icon: "github" },
          ],
        },
      },
      {
        id: "divider-1",
        type: "divider",
        data: { style: "space" },
      },
      {
        id: "about-1",
        type: "about",
        data: {
          title: "About Me",
          content:
            "Share your story here. What's your background? What are you passionate about? What do you do for work or fun?\n\nThis is your space to connect with visitors and help them understand who you are.",
        },
      },
      {
        id: "portfolio-1",
        type: "portfolio",
        data: {
          title: "My Work",
          projects: [],
        },
      },
      {
        id: "contact-1",
        type: "contact",
        data: {
          title: "Get in Touch",
          email: null,
          calendarUrl: null,
          showForm: false,
        },
      },
    ],
  },
  {
    id: "bold",
    name: "Bold",
    description: "Strong typography with dark accents",
    preview: "/templates/bold.png",
    theme: {
      primaryColor: "#7c3aed",
      font: "inter",
      template: "bold",
    },
    blocks: [
      {
        id: "hero-1",
        type: "hero",
        data: {
          name: "Your Name",
          headline: "Making an impact",
          bio: "Bold statement about who you are and what you stand for. Make it memorable.",
          imageUrl: null,
        },
      },
      {
        id: "links-1",
        type: "links",
        data: {
          links: [
            { id: "l1", label: "Twitter", url: "", icon: "twitter" },
            { id: "l2", label: "Instagram", url: "", icon: "instagram" },
            { id: "l3", label: "YouTube", url: "", icon: "youtube" },
          ],
        },
      },
      {
        id: "portfolio-1",
        type: "portfolio",
        data: {
          title: "Featured Work",
          projects: [],
        },
      },
      {
        id: "contact-1",
        type: "contact",
        data: {
          title: "Let's Connect",
          email: null,
          calendarUrl: null,
          showForm: false,
        },
      },
    ],
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional professional look",
    preview: "/templates/classic.png",
    theme: {
      primaryColor: "#0d9488",
      font: "georgia",
      template: "classic",
    },
    blocks: [
      {
        id: "hero-1",
        type: "hero",
        data: {
          name: "Your Name",
          headline: "Professional Title",
          bio: "A professional summary of your experience and expertise. Highlight your credentials and what you bring to the table.",
          imageUrl: null,
        },
      },
      {
        id: "about-1",
        type: "about",
        data: {
          title: "Professional Background",
          content:
            "Detail your professional journey, key achievements, and areas of expertise. This is your digital resume summary.",
        },
      },
      {
        id: "divider-1",
        type: "divider",
        data: { style: "line" },
      },
      {
        id: "links-1",
        type: "links",
        data: {
          links: [
            { id: "l1", label: "LinkedIn", url: "", icon: "linkedin" },
            { id: "l2", label: "Email", url: "", icon: "email" },
          ],
        },
      },
      {
        id: "contact-1",
        type: "contact",
        data: {
          title: "Contact",
          email: null,
          calendarUrl: null,
          showForm: false,
        },
      },
    ],
  },
]

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id)
}

export function cloneTemplateBlocks(blocks: Block[]): Block[] {
  return blocks.map((block) => ({
    ...block,
    id: crypto.randomUUID(),
    data: JSON.parse(JSON.stringify(block.data)),
  })) as Block[]
}

export type TemplateId = "modern" | "bold" | "classic"

export function resolveTemplate(template: string | null | undefined): TemplateId {
  if (template === "bold" || template === "classic" || template === "modern") return template
  return "modern"
}

function linear(channel: number) {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string) {
  const normalized = hex.replace("#", "")
  const r = parseInt(normalized.slice(0, 2), 16)
  const g = parseInt(normalized.slice(2, 4), 16)
  const b = parseInt(normalized.slice(4, 6), 16)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

export function contrastRatio(foreground: string, background: string) {
  const hi = Math.max(luminance(foreground), luminance(background))
  const lo = Math.min(luminance(foreground), luminance(background))
  return (hi + 0.05) / (lo + 0.05)
}

function buttonPair(primary: string, surface: string, foreground: string) {
  const hex = /^#[0-9a-fA-F]{6}$/.test(primary) ? primary : null
  if (hex && contrastRatio("#ffffff", hex) >= 4.5) {
    return { background: hex, foreground: "#ffffff" }
  }
  if (hex && contrastRatio(hex, surface) >= 4.5) {
    return { background: surface, foreground: hex }
  }
  return { background: surface, foreground }
}

const SURFACES = {
  modern: {
    bg: "#f8fafc",
    fg: "#0f172a",
    muted: "#475569",
    surface: "#ffffff",
    line: "#e2e8f0",
    radius: "999px",
    controlRadius: "1rem",
    measure: "42rem",
    heading: "clamp(2.5rem, 8vw, 4.25rem)",
    section: "1.5rem",
  },
  bold: {
    bg: "#0c0a09",
    fg: "#fafaf9",
    muted: "#d6d3d1",
    surface: "#1c1917",
    line: "#44403c",
    radius: "0px",
    controlRadius: "0px",
    measure: "72rem",
    heading: "clamp(3rem, 14vw, 6.5rem)",
    section: "clamp(2rem, 6vw, 3.5rem)",
  },
  classic: {
    bg: "#f7f3ea",
    fg: "#1c1917",
    muted: "#44403c",
    surface: "#fffdf8",
    line: "#d6d3d1",
    radius: "2px",
    controlRadius: "2px",
    measure: "40rem",
    heading: "clamp(2.25rem, 8vw, 3.25rem)",
    section: "1.75rem",
  },
} as const

export function templateVars(template: string | null | undefined, primaryColor: string): Record<string, string> {
  const id = resolveTemplate(template)
  const surface = SURFACES[id]
  const button = buttonPair(primaryColor, surface.surface, surface.fg)
  return {
    "--gpb-bg": surface.bg,
    "--gpb-fg": surface.fg,
    "--gpb-muted": surface.muted,
    "--gpb-surface": surface.surface,
    "--gpb-line": surface.line,
    "--gpb-primary": primaryColor,
    "--gpb-button-bg": button.background,
    "--gpb-button-fg": button.foreground,
    "--gpb-radius": surface.radius,
    "--gpb-control-radius": surface.controlRadius,
    "--gpb-measure": surface.measure,
    "--gpb-heading-size": surface.heading,
    "--gpb-section-size": surface.section,
  }
}
