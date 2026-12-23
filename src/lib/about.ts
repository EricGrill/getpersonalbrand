import { appUrl } from "@/lib/site-url"

export const ABOUT_DESCRIPTION =
  "Why GetPersonalBrand exists, what it does, why it is free to build and publish, and how your data is handled."

/** AboutPage + Organization structured data for /about. */
export function aboutJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About GetPersonalBrand",
    description: ABOUT_DESCRIPTION,
    url: appUrl("/about"),
    about: {
      "@type": "Organization",
      name: "GetPersonalBrand",
      url: appUrl(),
    },
  }
}
