import type { Metadata } from "next"
import { revalidateTag, unstable_cache } from "next/cache"
import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { Block, DEFAULT_THEME, SiteTheme } from "@/types/blocks"

export const PUBLIC_SITE_REVALIDATE_SECONDS = 60
export const PUBLIC_SITEMAP_CACHE_TAG = "public-sitemap"

const publicSiteSelect = {
  id: true,
  content: true,
  theme: true,
  published: true,
  publishedContent: true,
  publishedTheme: true,
  publishedAt: true,
  suspendedAt: true,
  createdAt: true,
  user: {
    select: {
      username: true,
      name: true,
      disabledAt: true,
    },
  },
} satisfies Prisma.SiteSelect

type PublicSiteRecord = Prisma.SiteGetPayload<{ select: typeof publicSiteSelect }>

export interface PublicSiteData {
  id: string
  username: string
  name: string | null
  content: Block[]
  theme: SiteTheme
  createdAt: string
  publishedAt: string | null
  domain?: string
}

function toPublicSite(site: PublicSiteRecord, domain?: string): PublicSiteData | null {
  if (!site.published || site.suspendedAt || site.user.disabledAt) {
    return null
  }

  const snapshotContent = site.publishedContent ?? site.content
  const snapshotTheme = site.publishedTheme ?? site.theme

  return {
    id: site.id,
    username: site.user.username,
    name: site.user.name,
    content: Array.isArray(snapshotContent) ? (snapshotContent as unknown as Block[]) : [],
    theme: (snapshotTheme as unknown as SiteTheme | null) || DEFAULT_THEME,
    createdAt: site.createdAt.toISOString(),
    publishedAt: site.publishedAt?.toISOString() ?? null,
    ...(domain ? { domain } : {}),
  }
}

function normalizeDomain(domain: string): string {
  return domain.trim().toLowerCase().replace(/\.$/, "")
}

export function publicSiteUsernameCacheTag(username: string): string {
  return `public-site:username:${username}`
}

export function publicSiteDomainCacheTag(domain: string): string {
  return `public-site:domain:${normalizeDomain(domain)}`
}

export async function getPublicSiteByUsername(username: string): Promise<PublicSiteData | null> {
  return unstable_cache(
    async () => {
      const site = await prisma.site.findFirst({
        where: { user: { is: { username } } },
        select: publicSiteSelect,
      })

      return site ? toPublicSite(site) : null
    },
    ["public-site", "username", username],
    {
      revalidate: PUBLIC_SITE_REVALIDATE_SECONDS,
      tags: [publicSiteUsernameCacheTag(username)],
    },
  )()
}

export async function getPublicSiteByDomain(domain: string): Promise<PublicSiteData | null> {
  const normalizedDomain = normalizeDomain(domain)

  return unstable_cache(
    async () => {
      const domainRecord = await prisma.domain.findFirst({
        where: { domain: normalizedDomain },
        select: {
          domain: true,
          status: true,
          verifiedAt: true,
          site: { select: publicSiteSelect },
        },
      })

      if (!domainRecord || domainRecord.status !== "verified" || !domainRecord.verifiedAt) {
        return null
      }

      return toPublicSite(domainRecord.site, domainRecord.domain)
    },
    ["public-site", "domain", normalizedDomain],
    {
      revalidate: PUBLIC_SITE_REVALIDATE_SECONDS,
      tags: [publicSiteDomainCacheTag(normalizedDomain)],
    },
  )()
}

// Expire at once (not stale-while-revalidate): publish, unpublish, suspend and disable must
// show on the very next request, or a taken-down page is served one more time.
const EXPIRE_NOW = { expire: 0 }

export function revalidatePublicSite(username: string, domains: string[] = []): void {
  revalidateTag(publicSiteUsernameCacheTag(username), EXPIRE_NOW)
  for (const domain of domains) {
    revalidateTag(publicSiteDomainCacheTag(domain), EXPIRE_NOW)
  }
  revalidateTag(PUBLIC_SITEMAP_CACHE_TAG, EXPIRE_NOW)
}

/**
 * Expire every cached public copy of one site (its username page and all its custom domains).
 * Call after any write that changes what the public sees. `extraDomains` covers domains that
 * were just deleted and are no longer linked to the site.
 */
export async function expirePublicSite(
  where: { siteId: string } | { userId: string },
  extraDomains: string[] = [],
): Promise<void> {
  const site = await prisma.site.findFirst({
    where: "siteId" in where ? { id: where.siteId } : { userId: where.userId },
    select: { user: { select: { username: true } }, domains: { select: { domain: true } } },
  })
  const domains = [...(site?.domains.map((d) => d.domain) ?? []), ...extraDomains]
  if (site) {
    revalidatePublicSite(site.user.username, domains)
    return
  }
  for (const domain of domains) revalidateTag(publicSiteDomainCacheTag(domain), EXPIRE_NOW)
  revalidateTag(PUBLIC_SITEMAP_CACHE_TAG, EXPIRE_NOW)
}

export function getPublicSiteHero(site: PublicSiteData): {
  name: string
  headline: string
  description: string
} {
  const hero = site.content.find((block) => block.type === "hero")
  const heroData = hero?.type === "hero" ? hero.data : null
  const name = heroData?.name.trim() || site.name?.trim() || site.username
  const headline = heroData?.headline.trim() || ""
  const description = heroData?.bio.trim() || headline || `${name} on GetPersonalBrand`

  return { name, headline, description: description.slice(0, 160) }
}

export function getPublicSiteMetadata(site: PublicSiteData, canonical: string): Metadata {
  const { name, headline, description } = getPublicSiteHero(site)
  const title = headline ? `${name} | ${headline}` : name
  const isNewSite = Date.now() - new Date(site.createdAt).getTime() < 24 * 60 * 60 * 1000
  const canonicalUrl = new URL(canonical)
  const shareImagePath = site.domain
    ? "/opengraph-image"
    : `${canonicalUrl.pathname.replace(/\/$/, "")}/opengraph-image`
  const shareImageUrl = new URL(shareImagePath, canonicalUrl.origin).toString()

  return {
    metadataBase: new URL(canonicalUrl.origin),
    title,
    description,
    alternates: { canonical },
    robots: { index: !isNewSite, follow: !isNewSite },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "GetPersonalBrand",
      type: "profile",
      images: [
        {
          url: shareImageUrl,
          width: 1200,
          height: 630,
          alt: `${name} on GetPersonalBrand`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImageUrl],
    },
  }
}
