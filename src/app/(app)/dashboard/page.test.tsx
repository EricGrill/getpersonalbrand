// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import DashboardPage from "./page"

type AnalyticsEvent = { siteId: string; eventType: string; visitorHash: string | null }

const db = vi.hoisted(() => ({
  events: [] as AnalyticsEvent[],
  site: {
    id: "site-1",
    content: [{ id: "hero", type: "hero", data: { name: "Draft name" } }],
    theme: { primaryColor: "#000000" },
    published: true,
    publishedContent: [{ id: "hero", type: "hero", data: { name: "Draft name" } }] as unknown,
    publishedTheme: { primaryColor: "#000000" } as unknown,
  },
}))

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(async () => ({ user: { id: "user-1" } })),
}))
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => { throw new Error(`Redirect: ${path}`) }),
}))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async () => ({
        id: "user-1",
        name: "Ada",
        username: "ada",
        site: db.site,
      })),
    },
    analyticsEvent: {
      count: vi.fn(async ({ where }: { where: { siteId: string; eventType: string } }) =>
        db.events.filter((event) => event.siteId === where.siteId && event.eventType === where.eventType).length,
      ),
      findMany: vi.fn(async ({ where }: { where: { siteId: string; eventType: string } }) => {
        const hashes = db.events
          .filter((event) => event.siteId === where.siteId && event.eventType === where.eventType && event.visitorHash !== null)
          .map((event) => event.visitorHash)
        return [...new Set(hashes)].map((visitorHash) => ({ visitorHash }))
      }),
    },
  },
}))

async function renderDashboard() {
  render(await DashboardPage())
}

function statValue(label: string) {
  return screen.getByText(label).parentElement?.querySelector(".text-2xl")?.textContent
}

beforeEach(() => {
  db.events = [
    { siteId: "site-1", eventType: "page_view", visitorHash: "visitor-a" },
    { siteId: "site-1", eventType: "page_view", visitorHash: "visitor-a" },
    { siteId: "site-1", eventType: "page_view", visitorHash: "visitor-b" },
    ...Array.from({ length: 5 }, () => ({ siteId: "site-1", eventType: "link_click", visitorHash: "visitor-a" })),
    { siteId: "another-site", eventType: "page_view", visitorHash: "visitor-c" },
    { siteId: "another-site", eventType: "link_click", visitorHash: "visitor-c" },
  ]
  db.site.publishedContent = db.site.content
  db.site.publishedTheme = db.site.theme
})

afterEach(() => cleanup())

describe("dashboard analytics", () => {
  it("shows 3 visits from 3 seeded page views", async () => {
    await renderDashboard()
    expect(statValue("Visits")).toBe("3")
    expect(screen.queryByText("Total Page Views")).toBeNull()
  })

  it("shows 5 link clicks separately from visits", async () => {
    await renderDashboard()
    expect(statValue("Link clicks")).toBe("5")
    expect(statValue("Visits")).toBe("3")
  })

  it("shows 2 unique visitors using visitor hashes", async () => {
    await renderDashboard()
    expect(statValue("Unique visitors")).toBe("2")
  })
})

describe("dashboard publication status", () => {
  it("shows unpublished changes and a Publish link when the draft differs", async () => {
    db.site.publishedContent = [{ id: "hero", type: "hero", data: { name: "Published name" } }]
    await renderDashboard()
    expect(screen.getByText("Live · unpublished changes")).toBeTruthy()
    expect(screen.getByRole("link", { name: "Publish" }).getAttribute("href")).toBe("/editor")
  })

  it("shows Live without a Publish link when the snapshots match", async () => {
    await renderDashboard()
    expect(screen.getByText("Live")).toBeTruthy()
    expect(screen.queryByRole("link", { name: "Publish" })).toBeNull()
  })

  it("detects theme changes even when the content matches", async () => {
    db.site.publishedTheme = { primaryColor: "#ffffff" }
    await renderDashboard()
    expect(screen.getByText("Live · unpublished changes")).toBeTruthy()
  })
})
