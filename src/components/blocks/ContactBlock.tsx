"use client"

import { FormEvent, useId, useState } from "react"
import { ContactBlock as ContactBlockType } from "@/types/blocks"
import { resolveTemplate } from "@/lib/templates"
import { Mail, Calendar } from "lucide-react"
import { buttonStyle, externalLinkProps, focusRing, inkStyle, safeMailHref, safeOutboundHref } from "./safe-href"

interface Props {
  block: ContactBlockType
  isEditing?: boolean
  onUpdate?: (data: ContactBlockType["data"]) => void
  primaryColor?: string
  template?: string
  siteId?: string
}

const FRAME = {
  modern: "mx-auto max-w-md py-16 text-center",
  bold: "py-12 text-left",
  classic: "mx-auto max-w-prose border-t py-12 text-left",
} as const

const TITLE = {
  modern: "mb-6 font-medium tracking-wide",
  bold: "mb-6 font-bold uppercase leading-none tracking-tight",
  classic: "mb-6 font-normal",
} as const

export function ContactBlock({
  block,
  isEditing,
  onUpdate,
  primaryColor = "#2563eb",
  template,
  siteId,
}: Props) {
  const templateId = resolveTemplate(template)
  const { title, email, calendarUrl, showForm } = block.data
  const mailto = safeMailHref(email)
  const calendar = safeOutboundHref(calendarUrl)
  const nameId = useId()
  const emailId = useId()
  const messageId = useId()
  const [name, setName] = useState("")
  const [sender, setSender] = useState("")
  const [message, setMessage] = useState("")
  const [website, setWebsite] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  const update = (patch: Partial<ContactBlockType["data"]>) => {
    onUpdate?.({ ...block.data, ...patch })
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isEditing || status === "sending") return
    setStatus("sending")
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: siteId ?? "",
          name: name.trim(),
          email: sender.trim(),
          message: message.trim(),
          website,
        }),
      })
      setStatus(response.ok ? "sent" : "error")
    } catch {
      setStatus("error")
    }
  }

  const actionClass = `inline-flex w-full min-w-0 items-center justify-center gap-2 border-2 px-6 py-3 text-base font-semibold break-words ${focusRing}`
  const fieldClass = `w-full max-w-full border px-3 py-2 text-base ${focusRing}`
  const fieldStyle = {
    background: "var(--gpb-surface, #ffffff)",
    color: "var(--gpb-fg, #0f172a)",
    borderColor: "var(--gpb-line, #cbd5e1)",
    borderRadius: "var(--gpb-control-radius, 0.5rem)",
    outlineColor: `var(--gpb-primary, ${primaryColor})`,
  }

  return (
    <section
      data-contact-layout={templateId}
      className={FRAME[templateId]}
      style={{ ...inkStyle(primaryColor), borderColor: "var(--gpb-line, #d6d3d1)" }}
    >
      {isEditing ? (
        <input
          type="text"
          value={title}
          aria-label="Contact title"
          onChange={(event) => update({ title: event.target.value })}
          className={`${TITLE[templateId]} w-full max-w-full border-b-2 border-dashed border-gray-300 bg-transparent text-center text-inherit ${focusRing}`}
          style={{ fontSize: "var(--gpb-section-size, 1.5rem)" }}
          placeholder="Section Title"
        />
      ) : (
        <h2 className={TITLE[templateId]} style={{ fontSize: "var(--gpb-section-size, 1.5rem)" }}>
          {title}
        </h2>
      )}

      {isEditing && (
        <label className="mb-6 inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showForm}
            onChange={(event) => update({ showForm: event.target.checked })}
            className={`h-4 w-4 ${focusRing}`}
          />
          Show contact form
        </label>
      )}

      <div className={`flex w-full min-w-0 flex-col gap-4 ${templateId === "modern" ? "items-stretch" : "items-stretch"}`}>
        {isEditing ? (
          <div className="flex items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-3">
            <Mail className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
            <input
              type="email"
              value={email || ""}
              aria-label="Contact email"
              onChange={(event) => update({ email: event.target.value || null })}
              className={`min-w-0 flex-1 bg-transparent ${focusRing}`}
              placeholder="your@email.com"
            />
          </div>
        ) : mailto ? (
          <a href={mailto} className={actionClass} style={buttonStyle(primaryColor)}>
            <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
            Email Me
          </a>
        ) : null}

        {isEditing ? (
          <div className="flex items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-3">
            <Calendar className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
            <input
              type="text"
              value={calendarUrl || ""}
              aria-label="Calendar URL"
              onChange={(event) => update({ calendarUrl: event.target.value || null })}
              className={`min-w-0 flex-1 bg-transparent ${focusRing}`}
              placeholder="https://calendly.com/..."
            />
          </div>
        ) : calendar ? (
          <a
            href={calendar}
            className={actionClass}
            style={{
              ...buttonStyle(primaryColor),
              background: "transparent",
              color: "var(--gpb-fg, #0f172a)",
            }}
            {...externalLinkProps(calendar)}
          >
            <Calendar className="h-5 w-5 shrink-0" aria-hidden="true" />
            Book a Call
          </a>
        ) : null}
      </div>

      {showForm && status === "sent" ? (
        <p className="mt-6" role="status">
          Message sent. Thank you.
        </p>
      ) : null}

      {showForm && status !== "sent" ? (
        <form aria-label={title} onSubmit={onSubmit} className="mt-6 space-y-4 text-left">
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
          </div>

          <div>
            <label htmlFor={nameId} className="mb-1 block text-sm font-medium">
              Name
            </label>
            <input
              id={nameId}
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClass}
              style={fieldStyle}
            />
          </div>
          <div>
            <label htmlFor={emailId} className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              value={sender}
              onChange={(event) => setSender(event.target.value)}
              className={fieldClass}
              style={fieldStyle}
            />
          </div>
          <div>
            <label htmlFor={messageId} className="mb-1 block text-sm font-medium">
              Message
            </label>
            <textarea
              id={messageId}
              name="message"
              required
              rows={5}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={fieldClass}
              style={fieldStyle}
            />
          </div>

          {status === "error" ? (
            <p role="alert">Could not send your message. Please try again.</p>
          ) : null}

          <button
            type="submit"
            className={actionClass}
            style={buttonStyle(primaryColor)}
            disabled={isEditing || status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
        </form>
      ) : null}
    </section>
  )
}
