"use client"

import { useState } from "react"
import { Mail, MailOpen, Trash2 } from "lucide-react"
import { notifyMessagesChanged } from "./events"

export interface InboxMessage {
  id: string
  name: string
  email: string
  message: string
  createdAt: string
  readAt: string | null
  noticeStatus: "sent" | "failed" | "skipped" | null
}

export function MessagesInbox({ initialMessages }: { initialMessages: InboxMessage[] }) {
  const [messages, setMessages] = useState(initialMessages)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function setRead(id: string, read: boolean) {
    setBusyId(id)
    setError(null)
    try {
      const response = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read }),
      })
      if (!response.ok) throw new Error()
      setMessages((current) =>
        current.map((m) => (m.id === id ? { ...m, readAt: read ? new Date().toISOString() : null } : m)),
      )
      notifyMessagesChanged()
    } catch {
      setError("Could not update the message. Please try again.")
    } finally {
      setBusyId(null)
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this message? This cannot be undone.")) return
    setBusyId(id)
    setError(null)
    try {
      const response = await fetch(`/api/messages/${encodeURIComponent(id)}`, { method: "DELETE" })
      if (!response.ok) throw new Error()
      setMessages((current) => current.filter((m) => m.id !== id))
      notifyMessagesChanged()
    } catch {
      setError("Could not delete the message. Please try again.")
    } finally {
      setBusyId(null)
    }
  }

  if (messages.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
        No messages yet. Turn on the contact form in your contact block to receive them.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <ul className="space-y-3">
        {messages.map((m) => {
          const unread = !m.readAt
          return (
            <li
              key={m.id}
              data-testid="message"
              className={`bg-white rounded-lg border p-4 ${unread ? "border-blue-300" : "border-gray-200"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className={`text-gray-900 ${unread ? "font-semibold" : "font-medium"}`}>
                    {m.name}
                    {unread && <span className="ml-2 text-xs text-blue-700">New</span>}
                  </p>
                  <a href={`mailto:${m.email}`} className="text-sm text-blue-600 hover:underline break-all">
                    {m.email}
                  </a>
                  <p className="text-xs text-gray-500 mt-1">
                    <time dateTime={m.createdAt}>{new Date(m.createdAt).toLocaleString()}</time>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => setRead(m.id, unread)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-sm text-gray-600 hover:text-gray-900 rounded border border-gray-200 disabled:opacity-50"
                  >
                    {unread ? <MailOpen className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                    {unread ? "Mark as read" : "Mark as unread"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => remove(m.id)}
                    aria-label={`Delete message from ${m.name}`}
                    className="inline-flex items-center gap-1 px-2 py-1 text-sm text-red-600 hover:text-red-800 rounded border border-gray-200 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
              <p className="mt-3 text-gray-800 whitespace-pre-wrap break-words">{m.message}</p>
              {m.noticeStatus && (
                <p className={`mt-3 text-xs font-medium ${m.noticeStatus === "sent" ? "text-green-700" : "text-red-700"}`}>
                  {m.noticeStatus === "sent" ? "Emailed to you" : "Email didn't send, reply from here"}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
