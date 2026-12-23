import Link from "next/link"
import { BrandMark } from "./brand-mark"
import { MarketingFooterNav } from "./marketing-footer-nav"
import { getFooterColumns, type FooterColumn } from "./marketing-nav"

export interface MarketingFooterProps {
  columns?: readonly FooterColumn[]
}

export function MarketingFooter({
  columns = getFooterColumns(),
}: MarketingFooterProps = {}) {
  return (
    <footer className="bg-[#173f35] text-white">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-10 border-b border-white/15 pb-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)] lg:gap-12">
          <div className="max-w-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-xl py-1 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8ff8d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#173f35]"
              aria-label="GetPersonalBrand home"
            >
              <BrandMark />
              <span className="text-sm font-extrabold tracking-[-0.02em]">
                GetPersonalBrand
              </span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-white/65">
              One personal website for your links, story, and best work.
            </p>
          </div>
          <MarketingFooterNav columns={columns} />
        </div>
        <div className="flex flex-col gap-2 pt-6 text-xs leading-5 text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} GetPersonalBrand. All rights reserved.</p>
          <p>Your work. Your story. Your site.</p>
        </div>
      </div>
    </footer>
  )
}
