"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { BrandMark } from "./brand-mark"
import {
  getHeaderNavLinks,
  isActiveNavPath,
  type NavLinkItem,
} from "./marketing-nav"

const focusRingClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173f35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f8f2]"

export interface MarketingHeaderNavProps {
  signedIn: boolean
  navLinks?: readonly NavLinkItem[]
}

export function MarketingHeaderNav({
  signedIn,
  navLinks = getHeaderNavLinks(),
}: MarketingHeaderNavProps) {
  const pathname = usePathname()
  const currentPath = pathname ?? ""
  const [openPathname, setOpenPathname] = useState<string | null>(null)
  const isMenuOpen = openPathname !== null && openPathname === currentPath
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const closeMenu = () => setOpenPathname(null)
  const toggleMenu = () =>
    setOpenPathname((prev) => (prev === currentPath ? null : currentPath))

  useEffect(() => {
    if (!isMenuOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        setOpenPathname(null)
        menuButtonRef.current?.focus()
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenPathname(null)
      }
    }

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(min-width: 1024px)")
        : null
    function handleMediaChange(event: MediaQueryListEvent) {
      if (event.matches) setOpenPathname(null)
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("mousedown", handlePointerDown)
    mediaQuery?.addEventListener("change", handleMediaChange)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("mousedown", handlePointerDown)
      mediaQuery?.removeEventListener("change", handleMediaChange)
    }
  }, [isMenuOpen])

  const signInActive = isActiveNavPath(pathname, "/login")
  const registerActive = isActiveNavPath(pathname, "/register")

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#173f35]/10 bg-[#f7f8f2]/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8 lg:px-10">
        <Link
          href="/"
          onClick={closeMenu}
          className={`flex min-w-0 items-center gap-2.5 rounded-xl py-1 pr-1 sm:gap-3 ${focusRingClass}`}
          aria-label="GetPersonalBrand home"
        >
          <BrandMark />
          <span className="truncate text-[14px] font-extrabold tracking-[-0.03em] text-[#173f35] sm:text-[15px]">
            GetPersonalBrand
          </span>
        </Link>

        {navLinks.length > 0 && (
          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const active = isActiveNavPath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition ${focusRingClass} ${
                    active
                      ? "bg-[#173f35]/10 font-bold text-[#173f35] ring-1 ring-inset ring-[#173f35]/15"
                      : "font-semibold text-[#173f35]/80 hover:bg-[#173f35]/5 hover:text-[#173f35]"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {signedIn ? (
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#173f35] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24594b] ${focusRingClass}`}
              >
                Dashboard
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  aria-current={signInActive ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition ${focusRingClass} ${
                    signInActive
                      ? "bg-[#173f35]/10 font-bold text-[#173f35]"
                      : "font-semibold text-[#173f35] hover:bg-[#173f35]/5"
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  aria-current={registerActive ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#173f35] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24594b] ${focusRingClass}`}
                >
                  Start free
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {signedIn ? (
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#173f35] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#24594b] sm:px-4 sm:py-2.5 sm:text-sm ${focusRingClass}`}
              >
                Dashboard
                <ArrowUpRight className="hidden size-4 sm:block" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  aria-current={signInActive ? "page" : undefined}
                  className={`hidden whitespace-nowrap rounded-full px-3 py-2 text-sm transition sm:inline-flex ${focusRingClass} ${
                    signInActive
                      ? "bg-[#173f35]/10 font-bold text-[#173f35]"
                      : "font-semibold text-[#173f35] hover:bg-[#173f35]/5"
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  aria-current={registerActive ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#173f35] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#24594b] sm:px-4 sm:py-2.5 sm:text-sm ${focusRingClass}`}
                >
                  Start free
                  <ArrowUpRight className="hidden size-4 sm:block" aria-hidden="true" />
                </Link>
              </>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="marketing-mobile-menu"
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#173f35]/15 bg-white/80 text-[#173f35] transition hover:bg-[#173f35]/5 ${focusRingClass}`}
            >
              {isMenuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-[#173f35]/10 bg-[#f7f8f2] px-4 pb-5 pt-3 shadow-[0_16px_40px_rgba(23,63,53,0.12)] sm:px-8 lg:hidden">
          <nav
            id="marketing-mobile-menu"
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1"
          >
            {navLinks.map((link) => {
              const active = isActiveNavPath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-base transition ${focusRingClass} ${
                    active
                      ? "bg-[#173f35]/10 font-bold text-[#173f35]"
                      : "font-semibold text-[#173f35]/85 hover:bg-[#173f35]/5 hover:text-[#173f35]"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span
                      className="size-2 rounded-full bg-[#6b8f3d]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              )
            })}

            <div className="mt-3 flex flex-col gap-2 border-t border-[#173f35]/10 pt-3">
              {signedIn ? (
                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#173f35] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24594b] ${focusRingClass}`}
                >
                  Dashboard
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    aria-current={signInActive ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#173f35]/15 bg-white px-5 py-2.5 text-sm transition ${focusRingClass} ${
                      signInActive
                        ? "font-bold text-[#173f35] ring-1 ring-inset ring-[#173f35]/20"
                        : "font-semibold text-[#173f35] hover:bg-[#173f35]/5"
                    }`}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMenu}
                    aria-current={registerActive ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#173f35] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24594b] ${focusRingClass}`}
                  >
                    Start free
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
