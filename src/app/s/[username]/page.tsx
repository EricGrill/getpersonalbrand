import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PublicSite } from "@/components/site/PublicSite"
import {
  getPublicSiteByUsername,
  getPublicSiteMetadata,
} from "@/lib/public-site"
import { siteUrl } from "@/lib/site-url"

interface PageProps {
  params: Promise<{ username: string }>
}

export const revalidate = 60

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params
  const site = await getPublicSiteByUsername(username)

  if (!site) {
    return { title: "Site not found", robots: { index: false, follow: false } }
  }

  return getPublicSiteMetadata(site, siteUrl(site.username))
}

export default async function UserSitePage({ params }: PageProps) {
  const { username } = await params
  const site = await getPublicSiteByUsername(username)

  if (!site) notFound()

  return <PublicSite site={site} />
}
