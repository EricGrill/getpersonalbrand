import type { MetadataRoute } from "next"
import { unstable_cache } from "next/cache"
import { prisma } from "@/lib/prisma"
import {
  PUBLIC_SITEMAP_CACHE_TAG,
  PUBLIC_SITE_REVALIDATE_SECONDS,
} from "@/lib/public-site"
import { appUrl, siteUrl } from "@/lib/site-url"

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
  const marketingPages = [
    { path: "", changeFrequency: "weekly" as const, priority: 1 },
    { path: "/blog", changeFrequency: "weekly" as const, priority: 0.6 },
    { path: "/blog/freelancer-personal-website", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/privacy", changeFrequency: "weekly" as const, priority: 0.3 },
    { path: "/terms", changeFrequency: "weekly" as const, priority: 0.3 },
    { path: "/acceptable-use", changeFrequency: "weekly" as const, priority: 0.3 },
  ].map((page) => ({
    url: appUrl(page.path),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }))
  const sites = await getSitemapSites()

  return [
    ...marketingPages,
    ...sites.map((site) => ({
      url: siteUrl(site.user.username),
      lastModified: site.publishedAt ?? site.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ]
}
