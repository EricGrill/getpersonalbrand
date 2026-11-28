import type { MetadataRoute } from "next"
import { appUrl } from "@/lib/site-url"

export const revalidate = 60

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/editor",
        "/settings",
        "/analytics",
        "/onboarding",
        "/login",
        "/register",
      ],
    },
    sitemap: appUrl("/sitemap.xml"),
  }
}
