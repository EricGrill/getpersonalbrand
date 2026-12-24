import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { DashboardNav } from "@/components/dashboard/DashboardNav"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  return (
    // A page marked data-fill-screen (the editor) gets exactly the space left under the menu.
    <div className="flex min-h-dvh flex-col bg-gray-50 md:has-[[data-fill-screen]]:h-dvh">
      <DashboardNav user={session.user} />
      <main className="min-h-0 flex-1">{children}</main>
    </div>
  )
}
