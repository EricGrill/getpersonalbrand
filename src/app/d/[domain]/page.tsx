import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PublicSite } from "@/components/site/PublicSite"
import {
  getPublicSiteByDomain,
  getPublicSiteMetadata,
} from "@/lib/public-site"

interface PageProps {
  params: Promise<{ domain: string }>
}

export const revalidate = 60

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { domain } = await params
  const site = await getPublicSiteByDomain(domain)

  if (!site) {
    return { title: "Site not found", robots: { index: false, follow: false } }
  }

  return getPublicSiteMetadata(site, new URL(`https://${site.domain}`).origin)
}

export default async function CustomDomainPage({ params }: PageProps) {
  const { domain } = await params
  const site = await getPublicSiteByDomain(domain)

  if (!site) notFound()

  return <PublicSite site={site} />
}
