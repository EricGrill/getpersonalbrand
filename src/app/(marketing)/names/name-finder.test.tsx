// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { NameFinder } from "./name-finder"

const fetchMock = vi.fn()

const openName = {
  name: "BrightNest",
  slug: "brightnest",
  reason: "A friendly nest.",
  score: 10,
  domains: [
    { domain: "brightnest.com", status: "available" },
    { domain: "brightnest.net", status: "taken" },
  ],
}

const takenCom = {
  name: "TakenNest",
  slug: "takennest",
  reason: "Already registered.",
  score: 8,
  domains: [
    { domain: "takennest.com", status: "taken" },
    { domain: "takennest.net", status: "available" },
  ],
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
  localStorage.clear()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

async function search(names: unknown[]) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === "/api/names") {
      return { ok: true, json: async () => ({ names, source: "basic" }) }
    }
    return { ok: true, json: async () => ({ success: true }) }
  })
  render(<NameFinder signedIn={false} />)
  fireEvent.change(screen.getByLabelText("What are you naming?"), {
    target: { value: "Mobile dog grooming" },
  })
  fireEvent.click(screen.getByRole("button", { name: "Find names" }))
  await screen.findByRole("heading", { name: "Ideas" })
}

describe("name finder fake door", () => {
  it("offers Use domain for my free site when the .com looks open", async () => {
    await search([openName])
    const link = screen.getByRole("link", { name: "Use brightnest.com for my free site" })
    expect(link.getAttribute("href")).toBe("/register?username=brightnest&domain=brightnest.com")
    expect(screen.getByRole("link", { name: "Start a site as BrightNest" })).toBeTruthy()
  })

  it("hides the domain button when the .com is not open", async () => {
    await search([takenCom])
    expect(screen.queryByRole("link", { name: /for my free site/ })).toBeNull()
    expect(screen.getByRole("link", { name: "Start a site as TakenNest" })).toBeTruthy()
  })

  it("counts a session that showed an open .com and a click on the fake door", async () => {
    await search([openName])
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/names/door", expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ eventType: "open_com_shown" }),
      }))
    })
    const door = screen.getByRole("link", { name: "Use brightnest.com for my free site" })
    door.addEventListener("click", (event) => event.preventDefault())
    fireEvent.click(door)
    expect(fetchMock).toHaveBeenCalledWith("/api/names/door", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ eventType: "use_domain_click", domain: "brightnest.com" }),
    }))
  })

  it("does not count a search whose names have no open .com", async () => {
    await search([takenCom])
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/names/door")).toBe(false)
  })
})
