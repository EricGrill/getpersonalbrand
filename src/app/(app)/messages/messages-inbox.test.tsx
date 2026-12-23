// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MessagesInbox, type InboxMessage } from "./messages-inbox"

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const messages: InboxMessage[] = [
  { id: "m2", name: "New Person", email: "new@example.org", message: "Second\nline", createdAt: "2026-11-20T00:00:00Z", readAt: null, noticeStatus: "sent" },
  { id: "m1", name: "Old Person", email: "old@example.org", message: "<b>first</b>", createdAt: "2026-11-01T00:00:00Z", readAt: "2026-11-02T00:00:00Z", noticeStatus: "failed" },
]

describe("MessagesInbox", () => {
  it("renders messages in the given order as text, not HTML", () => {
    render(<MessagesInbox initialMessages={messages} />)
    const items = screen.getAllByTestId("message")
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByText("New Person")).toBeTruthy()
    expect(within(items[0]).getByText("New")).toBeTruthy()
    expect(within(items[1]).getByText("<b>first</b>")).toBeTruthy()
    expect(within(items[0]).getByText("Emailed to you")).toBeTruthy()
    expect(within(items[1]).getByText("Email didn't send, reply from here")).toBeTruthy()
  })

  it("shows the delivery warning for skipped notices and no label for historical messages", () => {
    render(<MessagesInbox initialMessages={[
      { ...messages[0], id: "skipped", noticeStatus: "skipped" },
      { ...messages[0], id: "historical", noticeStatus: null },
    ]} />)
    const items = screen.getAllByTestId("message")
    expect(within(items[0]).getByText("Email didn't send, reply from here")).toBeTruthy()
    expect(within(items[1]).queryByText(/Emailed to you|Email didn't send/)).toBeNull()
  })

  it("marks a message read and deletes a message through the API", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) })
    vi.stubGlobal("fetch", fetchMock)
    vi.spyOn(window, "confirm").mockReturnValue(true)
    const changed = vi.fn()
    window.addEventListener("gpb:messages-changed", changed)

    render(<MessagesInbox initialMessages={messages} />)
    await userEvent.click(screen.getByRole("button", { name: /mark as read/i }))
    expect(fetchMock).toHaveBeenCalledWith("/api/messages/m2", expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ read: true }),
    }))
    await waitFor(() => expect(screen.getAllByRole("button", { name: /mark as unread/i })).toHaveLength(2))

    await userEvent.click(screen.getByRole("button", { name: "Delete message from Old Person" }))
    expect(fetchMock).toHaveBeenLastCalledWith("/api/messages/m1", { method: "DELETE" })
    await waitFor(() => expect(screen.getAllByTestId("message")).toHaveLength(1))
    expect(changed).toHaveBeenCalledTimes(2)
    window.removeEventListener("gpb:messages-changed", changed)
  })

  it("shows an error and keeps the message when the API refuses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }))
    vi.spyOn(window, "confirm").mockReturnValue(true)
    render(<MessagesInbox initialMessages={messages} />)
    await userEvent.click(screen.getByRole("button", { name: "Delete message from New Person" }))
    expect((await screen.findByRole("alert")).textContent).toMatch(/could not delete/i)
    expect(screen.getAllByTestId("message")).toHaveLength(2)
  })

  it("shows an empty state", () => {
    render(<MessagesInbox initialMessages={[]} />)
    expect(screen.getByText(/no messages yet/i)).toBeTruthy()
  })
})
