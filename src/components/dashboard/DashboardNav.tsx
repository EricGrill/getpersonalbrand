"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { siteUrl } from "@/lib/site-url"
import {
  LayoutDashboard,
  Edit,
  BarChart3,
  Settings,
  LogOut,
  Globe,
  Inbox,
  Search,
} from "lucide-react"
import { UnreadMessagesBadge } from "@/app/(app)/messages/unread-badge"

interface DashboardNavProps {
  user: {
    name?: string | null
    email?: string | null
    username: string
  }
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/editor", label: "Editor", icon: Edit },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/messages", label: "Messages", icon: Inbox, unreadBadge: true },
  { href: "/names", label: "Name finder", icon: Search },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function DashboardNav({ user }: DashboardNavProps) {
  const pathname = usePathname()
  const links = NAV_ITEMS.map((item) => {
    const Icon = item.icon
    const isActive = pathname === item.href

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
          isActive
            ? "bg-blue-50 text-blue-700"
            : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
        }`}
      >
        <Icon className="w-4 h-4" aria-hidden="true" />
        {item.label}
        {"unreadBadge" in item && <UnreadMessagesBadge />}
      </Link>
    )
  })

  return (
    <nav aria-label="Main navigation" className="shrink-0 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Below xl the links get their own row, and wrap on phones so none are hidden. */}
        <div className="flex flex-wrap items-center xl:h-16 xl:flex-nowrap">
          <Link href="/dashboard" className="flex h-16 items-center text-lg font-bold text-gray-900 sm:text-xl">
            GetPersonalBrand
          </Link>

          <div className="order-last -ml-3 flex w-full flex-wrap gap-1 pb-2 xl:order-none xl:ml-6 xl:w-auto xl:flex-nowrap xl:pb-0">
            {links}
          </div>

          <div className="ml-auto flex items-center gap-4">
            <a
              href={siteUrl(user.username)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 whitespace-nowrap text-sm text-gray-600 hover:text-gray-900"
            >
              <Globe className="w-4 h-4" />
              View Site
            </a>

            <div className="border-l border-gray-200 h-6" />

            <div className="flex items-center gap-3">
              <span className="hidden max-w-40 truncate text-sm text-gray-700 xl:inline">
                {user.name || user.email}
              </span>
              <button
                type="button"
                aria-label="Sign out"
                title="Sign out"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
