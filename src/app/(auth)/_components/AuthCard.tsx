import Link from "next/link"
import type { ReactNode } from "react"

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        <h1 className="text-2xl font-semibold text-center text-gray-900">{title}</h1>
        {children}
        <p className="text-center text-sm">
          <Link href="/login" className="text-blue-600 hover:text-blue-500">Back to sign in</Link>
        </p>
      </div>
    </main>
  )
}
