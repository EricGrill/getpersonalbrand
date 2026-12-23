"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { isActiveNavPath, type FooterColumn } from "./marketing-nav"

const footerFocusRingClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8ff8d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#173f35]"

const columnGridClasses: Record<number, string> = {
  1: "grid grid-cols-1 gap-8",
  2: "grid grid-cols-2 gap-8 sm:gap-12",
  3: "grid grid-cols-2 gap-8 sm:grid-cols-3",
  4: "grid grid-cols-2 gap-8 sm:grid-cols-4",
}

export function MarketingFooterNav({
  columns,
}: {
  columns: readonly FooterColumn[]
}) {
  const pathname = usePathname()
  const gridClass = columnGridClasses[columns.length] ?? columnGridClasses[4]

  return (
    <nav aria-label="Footer navigation" className={gridClass}>
      {columns.map((column) => {
        const headingId = `footer-nav-${column.id}`
        return (
          <div key={column.id} className="min-w-0">
            <h2
              id={headingId}
              className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#d8ff8d]"
            >
              {column.title}
            </h2>
            <ul aria-labelledby={headingId} className="mt-4 space-y-2.5">
              {column.links.map((link) => {
                const active = isActiveNavPath(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-block rounded-sm text-sm transition ${footerFocusRingClass} ${
                        active
                          ? "font-semibold text-[#d8ff8d] underline decoration-[#d8ff8d]/70 underline-offset-4"
                          : "font-medium text-white/75 hover:text-[#d8ff8d]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}
