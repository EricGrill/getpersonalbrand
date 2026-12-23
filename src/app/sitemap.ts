import type { MetadataRoute } from "next"
import { unstable_cache } from "next/cache"
import { prisma } from "@/lib/prisma"
import {
  PUBLIC_SITEMAP_CACHE_TAG,
  PUBLIC_SITE_REVALIDATE_SECONDS,
} from "@/lib/public-site"
import { appUrl, siteUrl } from "@/lib/site-url"
import { showsSiteInSearch } from "@/lib/search-settings"
import type { SiteTheme } from "@/types/blocks"

export const dynamic = "force-dynamic"
export const revalidate = 60

const getSitemapSites = unstable_cache(
  async () =>
    prisma.site.findMany({
      where: {
        published: true,
        suspendedAt: null,
        user: { is: { disabledAt: null } },
      },
      select: {
        publishedAt: true,
        updatedAt: true,
        publishedTheme: true,
        theme: true,
        user: { select: { username: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
      take: 5000,
    }),
  ["public-sitemap"],
  {
    revalidate: PUBLIC_SITE_REVALIDATE_SECONDS,
    tags: [PUBLIC_SITEMAP_CACHE_TAG],
  },
)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const marketingPages = ["", "/names", "/privacy", "/terms", "/acceptable-use"].map((path) => ({
    url: appUrl(path),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/names" ? 0.8 : 0.3,
  }))
  const sites = await getSitemapSites()

  return [
    ...marketingPages,
    ...sites
      .filter((site) => showsSiteInSearch((site.publishedTheme ?? site.theme) as SiteTheme | null))
      .map((site) => ({
        url: siteUrl(site.user.username),
        lastModified: site.publishedAt ?? site.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
  ]
}
