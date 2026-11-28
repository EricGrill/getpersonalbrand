/** Fired after the inbox changes read state so the nav badge can refresh. */
export const MESSAGES_CHANGED_EVENT = "gpb:messages-changed"

export function notifyMessagesChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(MESSAGES_CHANGED_EVENT))
}
