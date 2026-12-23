// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://getpersonalbrand.com/"}

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { GoogleAnalytics } from "./google-analytics"

const route = vi.hoisted(() => ({ pathname: "/", segment: null as string | null }))
vi.mock("next/navigation", () => ({
  usePathname: () => route.pathname,
  useSelectedLayoutSegment: () => route.segment,
}))

const id = "G-YDL52ZJCT1"
const component = <GoogleAnalytics measurementId={id} />
const lookup = vi.fn()
const frame = () => screen.queryByTitle<HTMLIFrameElement>("Google Analytics")

beforeEach(() => {
  route.pathname = "/"
  route.segment = null
  localStorage.clear()
  lookup.mockReset().mockResolvedValue(Response.json({ required: true }))
  vi.stubGlobal("fetch", lookup)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([undefined, "", "G-INVALID", "G-XXXXXXXXXX", "UA-1234-5"])("does nothing without a valid ID (%s)", (measurementId) => {
  const { container } = render(<GoogleAnalytics measurementId={measurementId} />)
  expect(container.childNodes).toHaveLength(0)
  expect(lookup).not.toHaveBeenCalled()
})

it.each([
  ["/", "s"], ["/", "d"], ["/site/alice", null], ["/editor/preview", "(app)"],
  ["/reset-password", "(auth)"], ["/admin", "admin"], ["/unlisted", null],
])("skips %s rendered under %s even with consent", (pathname, segment) => {
  localStorage.setItem("gpb.google-analytics.v1", "accepted")
  Object.assign(route, { pathname, segment })
  const { container } = render(component)
  expect(container.childNodes).toHaveLength(0)
  expect(lookup).not.toHaveBeenCalled()
})

it("waits for consent, remembers a refusal and allows changes on the privacy page", async () => {
  const view = render(component)
  expect(frame()).toBeNull()
  const decline = await screen.findByText("Decline")
  expect(frame()).toBeNull()
  fireEvent.click(decline)
  view.unmount()
  route.pathname = "/privacy"
  render(component)
  fireEvent.click(await screen.findByText("Analytics settings"))
  expect(frame()).toBeNull()
  expect(lookup).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByText("Accept"))
  expect(frame()).toBeTruthy()
  document.cookie = "_ga=example; Path=/"
  fireEvent.click(screen.getByText("Analytics settings"))
  fireEvent.click(screen.getByText("Decline"))
  expect(frame()).toBeNull()
  expect(document.cookie).not.toContain("_ga=")
})

it("asks when the country check fails", async () => {
  lookup.mockRejectedValue(new Error("offline"))
  render(component)
  await screen.findByText("Accept")
  expect(frame()).toBeNull()
})

it("sends only explicit path changes to the isolated tag and drops it on a tenant route", async () => {
  lookup.mockResolvedValue(Response.json({ required: false }))
  window.history.replaceState(null, "", "/?email=private#private")
  document.title = "private"
  const view = render(component)
  await waitFor(() => expect(frame()).toBeTruthy())
  const node = frame()!
  expect(node.getAttribute("referrerpolicy")).toBe("no-referrer")
  const win = node.contentWindow as Window & { dataLayer: IArguments[] }
  // jsdom does not load iframe responses.
  win.document.write("<!doctype html><title>GetPersonalBrand</title>")
  fireEvent.load(node)
  fireEvent.load(node)
  route.pathname = "/dashboard"
  view.rerender(<GoogleAnalytics measurementId={id} />)
  const commands = win.dataLayer.map((entry) => Array.from(entry))
  expect(win.document.scripts).toHaveLength(1)
  expect(win.document.scripts[0].src).toBe(`https://www.googletagmanager.com/gtag/js?id=${id}`)
  expect(commands[0]).toEqual(["set", expect.objectContaining({ send_page_view: false, cookie_domain: "none" })])
  expect(commands.filter(([command]) => command === "config")).toHaveLength(1)
  expect(commands.filter(([command]) => command === "event")).toEqual(["/", "/dashboard"].map((path) =>
    ["event", "page_view", {
      send_to: id, page_location: `https://getpersonalbrand.com${path}`, page_title: "GetPersonalBrand", page_referrer: "",
    }],
  ))
  expect(JSON.stringify(commands)).not.toContain("private")
  route.pathname = "/"
  route.segment = "d"
  view.rerender(<GoogleAnalytics measurementId={id} />)
  expect(frame()).toBeNull()
})

it("withdraws consent in other tabs", async () => {
  localStorage.setItem("gpb.google-analytics.v1", "accepted")
  render(component)
  await waitFor(() => expect(frame()).toBeTruthy())
  fireEvent(window, new StorageEvent("storage", { key: "gpb.google-analytics.v1", newValue: "declined" }))
  expect(frame()).toBeNull()
  expect(lookup).not.toHaveBeenCalled()
})
