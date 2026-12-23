// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AboutBlock } from "./AboutBlock"
import { ContactBlock } from "./ContactBlock"
import { HeroBlock } from "./HeroBlock"
import { LinksBlock } from "./LinksBlock"
import { PortfolioBlock } from "./PortfolioBlock"
import type { AboutBlock as AboutBlockType, ContactBlock as ContactBlockType, HeroBlock as HeroBlockType, LinksBlock as LinksBlockType, PortfolioBlock as PortfolioBlockType } from "@/types/blocks"

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const hero = (imageUrl: string | null): HeroBlockType => ({
  id: "hero-1",
  type: "hero",
  data: { name: "Ada Lovelace", headline: "Mathematician", bio: "First programmer.", imageUrl },
})

describe("outbound URLs", () => {
  it("does not link javascript or data URLs and still links a safe https URL", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null)
    const block: LinksBlockType = {
      id: "links-1",
      type: "links",
      data: {
        links: [
          { id: "bad", label: "Bad script", url: "javascript:alert(1)", icon: "website" },
          { id: "data", label: "Bad data", url: "data:text/html,hi", icon: "website" },
          { id: "ok", label: "Example", url: "https://example.com/hello", icon: "website" },
        ],
      },
    }

    render(<LinksBlock block={block} />)

    expect(screen.queryByRole("link", { name: /bad script/i })).toBeNull()
    expect(screen.queryByRole("link", { name: /bad data/i })).toBeNull()
    expect(document.querySelector('a[href^="javascript:"]')).toBeNull()
    expect(document.querySelector('a[href^="data:"]')).toBeNull()

    await userEvent.click(screen.getByText("Bad script"))
    await userEvent.click(screen.getByText("Bad data"))
    expect(open).not.toHaveBeenCalled()

    const safe = screen.getByRole("link", { name: /example/i })
    expect(safe.getAttribute("href")).toBe("https://example.com/hello")
    expect(safe.getAttribute("rel")).toBe("noopener noreferrer")
    expect(safe.getAttribute("target")).toBe("_blank")
  })

  it("drops javascript and data project URLs and keeps a safe project link", () => {
    const block: PortfolioBlockType = {
      id: "portfolio-1",
      type: "portfolio",
      data: {
        title: "Work",
        projects: [
          { id: "bad", title: "Bad project", description: "nope", imageUrl: "javascript:alert(1)", url: "javascript:alert(1)" },
          { id: "data", title: "Data project", description: "nope", imageUrl: "data:text/html,hi", url: "data:text/html,hi" },
          { id: "ok", title: "Safe project", description: "yes", imageUrl: "https://example.com/shot.png", url: "https://example.com/work" },
        ],
      },
    }

    render(<PortfolioBlock block={block} />)

    expect(screen.queryByRole("link", { name: /bad project/i })).toBeNull()
    expect(screen.queryByRole("link", { name: /data project/i })).toBeNull()
    expect(document.querySelector('a[href^="javascript:"]')).toBeNull()
    expect(document.querySelector('a[href^="data:"]')).toBeNull()
    expect(document.querySelector('img[src^="javascript:"]')).toBeNull()
    expect(document.querySelector('img[src^="data:"]')).toBeNull()

    const safe = screen.getByRole("link", { name: /safe project/i })
    expect(safe.getAttribute("href")).toBe("https://example.com/work")
    expect(safe.getAttribute("rel")).toBe("noopener noreferrer")
    expect(screen.getByRole("img", { name: "Safe project" }).getAttribute("src")).toBe("https://example.com/shot.png")
  })

  it("drops an unsafe email or calendar URL", () => {
    const block: ContactBlockType = {
      id: "contact-1",
      type: "contact",
      data: {
        title: "Contact",
        email: "javascript:alert(1)",
        calendarUrl: "data:text/html,hi",
        showForm: false,
      },
    }

    render(<ContactBlock block={block} />)

    expect(screen.queryByRole("link")).toBeNull()
    expect(document.querySelector("a")).toBeNull()
  })
})

describe("hero photo", () => {
  it("shows alt text for a safe photo and omits an unsafe image URL", () => {
    const { rerender } = render(<HeroBlock block={hero("https://example.com/ada.png")} />)
    expect(screen.getByRole("img", { name: "Ada Lovelace" }).getAttribute("src")).toBe("https://example.com/ada.png")

    rerender(<HeroBlock block={hero("javascript:alert(1)")} />)
    expect(screen.queryByRole("img", { name: "Ada Lovelace" })).toBeNull()
    expect(document.querySelector('img[src^="javascript:"]')).toBeNull()
  })

  it("sets and removes the hero photo in edit mode", async () => {
    const onUpdate = vi.fn()
    const { rerender } = render(<HeroBlock block={hero(null)} isEditing onUpdate={onUpdate} />)

    await userEvent.click(screen.getByRole("button", { name: "Use a link instead" }))
    const field = screen.getByLabelText("Profile photo")
    await userEvent.click(field)
    await userEvent.paste("https://example.com/ada.png")
    expect(onUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({ imageUrl: "https://example.com/ada.png" }),
    )

    rerender(
      <HeroBlock
        block={hero("https://example.com/ada.png")}
        isEditing
        onUpdate={onUpdate}
      />,
    )
    await userEvent.clear(screen.getByLabelText("Profile photo"))
    expect(onUpdate).toHaveBeenLastCalledWith(expect.objectContaining({ imageUrl: null }))
  })
})

describe("portfolio image field", () => {
  it("replaces the pasted image URL box with ImageField", async () => {
    const onUpdate = vi.fn()
    const block: PortfolioBlockType = {
      id: "portfolio-1",
      type: "portfolio",
      data: {
        title: "Work",
        projects: [
          { id: "p1", title: "Engine", description: "Analytical", imageUrl: null, url: null },
        ],
      },
    }

    render(<PortfolioBlock block={block} isEditing onUpdate={onUpdate} />)

    expect(screen.queryByPlaceholderText("Image URL")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Use a link instead" }))
    const field = screen.getByLabelText("Project image")
    await userEvent.click(field)
    await userEvent.paste("https://example.com/engine.png")
    expect(onUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        projects: [expect.objectContaining({ imageUrl: "https://example.com/engine.png" })],
      }),
    )
  })
})

describe("about text", () => {
  it("renders plain paragraphs and line breaks without interpreting HTML", () => {
    const block: AboutBlockType = {
      id: "about-1",
      type: "about",
      data: {
        title: "About",
        content: "Line one\nLine two\n\n<script>alert(1)</script>",
      },
    }

    const { container } = render(<AboutBlock block={block} />)
    const copy = container.querySelector("[data-about-copy]")
    expect(copy?.querySelectorAll("p")).toHaveLength(2)
    expect(copy?.querySelector("br")).toBeTruthy()
    expect(copy?.querySelector("script")).toBeNull()
    expect(copy?.textContent).toContain("<script>alert(1)</script>")
    expect(screen.getByRole("heading", { level: 2, name: "About" })).toBeTruthy()
  })
})

describe("contact form", () => {
  const block = (showForm: boolean): ContactBlockType => ({
    id: "contact-1",
    type: "contact",
    data: { title: "Get in Touch", email: null, calendarUrl: null, showForm },
  })

  it("renders the form only when showForm is true", () => {
    const { rerender } = render(<ContactBlock block={block(false)} siteId="site-1" />)
    expect(screen.queryByRole("form", { name: "Get in Touch" })).toBeNull()

    rerender(<ContactBlock block={block(true)} siteId="site-1" />)
    expect(screen.getByRole("form", { name: "Get in Touch" })).toBeTruthy()
    expect(screen.getByLabelText("Name")).toBeTruthy()
    expect(screen.getByLabelText("Email")).toBeTruthy()
    expect(screen.getByLabelText("Message")).toBeTruthy()
    expect(screen.queryByRole("textbox", { name: /website/i })).toBeNull()
  })

  it("posts the contact contract and shows sending then sent", async () => {
    let resolveFetch: (response: Response) => void = () => {}
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        }),
    )
    vi.stubGlobal("fetch", fetchMock)

    render(<ContactBlock block={block(true)} siteId="site-1" />)
    await userEvent.type(screen.getByLabelText("Name"), "Ada")
    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com")
    await userEvent.type(screen.getByLabelText("Message"), "Hello there")
    await userEvent.click(screen.getByRole("button", { name: "Send message" }))

    expect(screen.getByRole("button", { name: /sending/i }).hasAttribute("disabled")).toBe(true)
    expect(fetchMock).toHaveBeenCalledWith("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId: "site-1",
        name: "Ada",
        email: "ada@example.com",
        message: "Hello there",
        website: "",
      }),
    })

    resolveFetch(new Response(JSON.stringify({ ok: true }), { status: 200 }))
    expect(await screen.findByText("Message sent. Thank you.")).toBeTruthy()
  })

  it("shows an error when the contact request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "nope" }), { status: 400 })),
    )

    render(<ContactBlock block={block(true)} siteId="site-1" />)
    await userEvent.type(screen.getByLabelText("Name"), "Ada")
    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com")
    await userEvent.type(screen.getByLabelText("Message"), "Hello there")
    await userEvent.click(screen.getByRole("button", { name: "Send message" }))

    expect(await screen.findByRole("alert")).toBeTruthy()
    expect(screen.getByLabelText("Message")).toBeTruthy()
  })

  it("toggles showForm in edit mode", async () => {
    const onUpdate = vi.fn()
    render(<ContactBlock block={block(false)} isEditing onUpdate={onUpdate} />)
    await userEvent.click(screen.getByRole("checkbox", { name: "Show contact form" }))
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ showForm: true }))
  })
})

describe("saved block shapes", () => {
  it("still renders a contact block saved before the form existed in the UI", () => {
    const saved: ContactBlockType = {
      id: "contact-old",
      type: "contact",
      data: { title: "Get in Touch", email: "ada@example.com", calendarUrl: null, showForm: false },
    }
    render(<ContactBlock block={saved} />)
    const email = screen.getByRole("link", { name: /email me/i })
    expect(email.getAttribute("href")).toBe("mailto:ada@example.com")
    expect(screen.queryByRole("form")).toBeNull()
  })
})
