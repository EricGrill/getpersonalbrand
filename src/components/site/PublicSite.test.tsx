// @vitest-environment jsdom
import { StrictMode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { PublicSite } from "./PublicSite"
import type { PublicSiteData } from "@/lib/public-site"

const site: PublicSiteData = {
  id: "site-1",
  username: "ada",
  name: "Ada",
  createdAt: "2026-11-01T12:00:00.000Z",
  publishedAt: "2026-11-27T12:00:00.000Z",
  theme: { primaryColor: "#2563eb", font: "inter", template: "modern" },
  content: [
    {
      id: "links-1",
      type: "links",
      data: {
        links: [
          {
            id: "link-portfolio",
            label: "Portfolio",
            url: "https://example.com/portfolio",
            icon: "website",
          },
        ],
      },
    },
  ],
}

let fetchMock: ReturnType<typeof vi.fn>
let sendBeaconMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true })))
  sendBeaconMock = vi.fn().mockReturnValue(true)
  vi.stubGlobal("fetch", fetchMock)
  vi.stubGlobal("open", vi.fn())
  Object.defineProperty(window.navigator, "sendBeacon", {
    configurable: true,
    value: sendBeaconMock,
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(window.navigator, "sendBeacon")
})

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(blob)
  })
}

describe("PublicSite", () => {
  it("sends one page_view on load, including in StrictMode", async () => {
    const { rerender } = render(
      <StrictMode>
        <PublicSite site={site} />
      </StrictMode>,
    )

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    const [, request] = fetchMock.mock.calls[0]
    expect(JSON.parse(request.body)).toEqual({
      siteId: "site-1",
      eventType: "page_view",
      referrer: null,
    })

    rerender(
      <StrictMode>
        <PublicSite site={{ ...site }} />
      </StrictMode>,
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it("sends a link_click beacon with the clicked link id", async () => {
    render(<PublicSite site={site} />)
    fireEvent.click(screen.getByRole("button", { name: "Portfolio" }))

    expect(sendBeaconMock).toHaveBeenCalledTimes(1)
    const [endpoint, payload] = sendBeaconMock.mock.calls[0]
    expect(endpoint).toBe("/api/analytics/track")
    expect(payload.type).toBe("application/json")
    expect(JSON.parse(await readBlob(payload))).toEqual({
      siteId: "site-1",
      eventType: "link_click",
      linkId: "link-portfolio",
      referrer: null,
    })
  })

  it("links to the app host in the public footer", () => {
    render(<PublicSite site={site} />)

    expect(screen.getByRole("link", { name: "Made with GetPersonalBrand" }).getAttribute("href")).toBe(
      "https://getpersonalbrand.com",
    )
    expect(screen.getByRole("link", { name: "Report this page" }).getAttribute("href")).toBe(
      "https://getpersonalbrand.com/report?site=ada",
    )
  })
})
