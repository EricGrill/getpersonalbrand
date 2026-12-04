"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
const buttonClass = "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"

async function send(url: string, method: string, body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = (await response.json().catch(() => null)) as { error?: unknown } | null
  if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : "Something went wrong")
  return data
}

function Notice({ error, message }: { error: string | null; message: string | null }) {
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>
  if (message) return <p role="status" className="text-sm text-green-700">{message}</p>
  return null
}

export function AccountSettings({
  name: initialName,
  username: initialUsername,
  hasPassword,
}: {
  name: string | null
  username: string
  hasPassword: boolean
}) {
  const router = useRouter()
  const busyRef = useRef(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [name, setName] = useState(initialName ?? "")
  const [username, setUsername] = useState(initialUsername)
  const [nextUsername, setNextUsername] = useState(initialUsername)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [deleteUsername, setDeleteUsername] = useState("")
  const [deletePassword, setDeletePassword] = useState("")
  const [nameError, setNameError] = useState<string | null>(null)
  const [nameMessage, setNameMessage] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [usernameMessage, setUsernameMessage] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function run(key: string, action: () => Promise<void>) {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(key)
    try {
      await action()
    } finally {
      busyRef.current = false
      setBusy(null)
    }
  }

  return (
    <div className="mt-8 space-y-8 border-t border-gray-200 pt-8">
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          void run("name", async () => {
            setNameError(null)
            setNameMessage(null)
            try {
              await send("/api/account/profile", "PATCH", { name })
              setNameMessage("Display name saved.")
              router.refresh()
            } catch (error) {
              setNameError(error instanceof Error ? error.message : "Something went wrong")
            }
          })
        }}
      >
        <label htmlFor="display-name" className="block text-sm font-medium text-gray-700">Display name</label>
        <input id="display-name" name="name" type="text" autoComplete="name" value={name} disabled={busy !== null} onChange={(event) => setName(event.target.value)} className={inputClass} />
        <Notice error={nameError} message={nameMessage} />
        <button type="submit" disabled={busy !== null} className={buttonClass}>{busy === "name" ? "Saving..." : "Save name"}</button>
      </form>

      {hasPassword && (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            void run("password", async () => {
              setPasswordError(null)
              setPasswordMessage(null)
              try {
                await send("/api/account/password", "POST", { currentPassword, newPassword })
                setCurrentPassword("")
                setNewPassword("")
                setPasswordMessage("Password updated.")
              } catch (error) {
                setPasswordError(error instanceof Error ? error.message : "Something went wrong")
              }
            })
          }}
        >
          <h3 className="text-sm font-semibold text-gray-900">Change password</h3>
          <div>
            <label htmlFor="current-password" className="block text-sm font-medium text-gray-700">Current password</label>
            <input id="current-password" name="currentPassword" type="password" autoComplete="current-password" value={currentPassword} disabled={busy !== null} onChange={(event) => setCurrentPassword(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">New password</label>
            <input id="new-password" name="newPassword" type="password" autoComplete="new-password" value={newPassword} disabled={busy !== null} onChange={(event) => setNewPassword(event.target.value)} className={inputClass} />
            <p className="mt-1 text-xs text-gray-500">At least 10 characters and at most 72 bytes.</p>
          </div>
          <Notice error={passwordError} message={passwordMessage} />
          <button type="submit" disabled={busy !== null} className={buttonClass}>Update password</button>
        </form>
      )}

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          void run("username", async () => {
            setUsernameError(null)
            setUsernameMessage(null)
            try {
              const data = await send("/api/account/username", "POST", { username: nextUsername }) as { username?: unknown } | null
              const saved = typeof data?.username === "string" ? data.username : nextUsername
              setUsername(saved)
              setNextUsername(saved)
              setUsernameMessage("Username updated. Your old address no longer works.")
              router.refresh()
            } catch (error) {
              setUsernameError(error instanceof Error ? error.message : "Something went wrong")
            }
          })
        }}
      >
        <h3 className="text-sm font-semibold text-gray-900">Change username</h3>
        <p className="text-sm text-gray-600">Your old address stops working immediately. You can change your username once every 30 days.</p>
        <label htmlFor="new-username" className="block text-sm font-medium text-gray-700">New username</label>
        <input id="new-username" name="username" type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" value={nextUsername} disabled={busy !== null} onChange={(event) => setNextUsername(event.target.value)} className={inputClass} />
        <Notice error={usernameError} message={usernameMessage} />
        <button type="submit" disabled={busy !== null} className={buttonClass}>Change username</button>
      </form>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-900">Download my data</h3>
        <p className="text-sm text-gray-600">One JSON file with your profile, site content, domains, and messages.</p>
        <a href="/api/account/export" className="inline-flex px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Download my data</a>
      </div>

      <form
        className="space-y-3 border border-red-200 rounded-lg p-4"
        onSubmit={(event) => {
          event.preventDefault()
          void run("delete", async () => {
            setDeleteError(null)
            try {
              await send("/api/account", "DELETE", {
                username: deleteUsername,
                ...(hasPassword ? { password: deletePassword } : {}),
              })
              await signOut({ callbackUrl: "/" })
            } catch (error) {
              setDeleteError(error instanceof Error ? error.message : "Something went wrong")
            }
          })
        }}
      >
        <h3 className="text-sm font-semibold text-red-700">Delete account</h3>
        <p className="text-sm text-gray-600">
          This permanently deletes your account, site, messages, and analytics. Custom domains are disconnected and uploaded images are deleted. This cannot be undone.
        </p>
        <p className="text-sm text-gray-700">Current username: @{username}</p>
        <div>
          <label htmlFor="delete-username" className="block text-sm font-medium text-gray-700">Type your username</label>
          <input id="delete-username" name="deleteUsername" type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" value={deleteUsername} disabled={busy !== null} onChange={(event) => setDeleteUsername(event.target.value)} className={inputClass} />
        </div>
        {hasPassword && (
          <div>
            <label htmlFor="delete-password" className="block text-sm font-medium text-gray-700">Password to confirm deletion</label>
            <input id="delete-password" name="deletePassword" type="password" autoComplete="current-password" value={deletePassword} disabled={busy !== null} onChange={(event) => setDeletePassword(event.target.value)} className={inputClass} />
          </div>
        )}
        <Notice error={deleteError} message={null} />
        <button type="submit" disabled={busy !== null} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">Delete account</button>
      </form>
    </div>
  )
}
