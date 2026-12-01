import { getPublicSiteByUsername } from "@/lib/public-site"
import { renderPublicSiteShareImage } from "../share-image"

interface ImageProps {
  params: Promise<{ username: string }>
}

export const alt = "GetPersonalBrand public site"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 60

export default async function OpenGraphImage({ params }: ImageProps) {
  const { username } = await params
  const site = await getPublicSiteByUsername(username)

  if (!site) return new Response(null, { status: 404 })

  return renderPublicSiteShareImage(site)
}
