import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import DigitalBusinessCardVsWebsitePage, { metadata } from "./page"

describe("digital business card vs website article", () => {
  it("answers the reader question and defines all three parts", () => {
    const html = renderToStaticMarkup(<DigitalBusinessCardVsWebsitePage />)

    expect(html).toContain("Digital business card vs website: what should your QR code open?")
    expect(html).toContain("You probably do not need both")
    expect(html).toContain("What each option actually is")
    expect(html).toContain("Digital business card app")
    expect(html).toContain("Personal website")
    expect(html).toContain("A scannable way to open a destination")
    expect(html).toContain('href="/"')
  })

  it("covers the requested comparison rows and dated official pricing", () => {
    const html = renderToStaticMarkup(<DigitalBusinessCardVsWebsitePage />)

    expect(html).toContain("Cost")
    expect(html).toContain("Save to contacts")
    expect(html).toContain("Updates")
    expect(html).toContain("Depth")
    expect(html).toContain("Ownership")
    expect(html).toContain("If you cancel")
    expect(html).toContain("What card apps cost on December 16, 2026")
    expect(html).toContain("$9.99 billed monthly or $7.33 per month billed annually")
    expect(html).toContain("Team is $6 per user per month on an annual plan")
    expect(html).toContain("A Mobilo-branded card is $19.99 one time, custom Classic is $39, custom Wood is $59, and custom Metal is $139")
    expect(html).toContain("https://support.blinq.me/en/articles/76752-blinq-plans-overview-free-premium-pro-business-enterprise")
    expect(html).toContain("https://docs.uniqode.com/en/articles/17048919-plans-and-pricing-for-uniqode-cards")
    expect(html).toContain("https://www.mobilocard.com/pricing")
  })

  it("explains static and dynamic codes, cancellation risk, and the hybrid workflow", () => {
    const html = renderToStaticMarkup(<DigitalBusinessCardVsWebsitePage />)

    expect(html).toContain("Static vs dynamic QR codes, especially when a subscription ends")
    expect(html).toContain("The destination is encoded directly in the squares")
    expect(html).toContain("The pattern contains a provider-managed redirect")
    expect(html).toContain("another 30 days")
    expect(html).toContain("redirect to a service page")
    expect(html).toContain("The hybrid: print a static QR code for your website")
    expect(html).toContain("Generate a static URL code")
    expect(html).toContain("Scan a printed proof with more than one phone")
  })

  it("gives balanced app recommendations, UTM measurement, and referrer caveats", () => {
    const html = renderToStaticMarkup(<DigitalBusinessCardVsWebsitePage />)

    expect(html).toContain("When a digital business card app is worth paying for")
    expect(html).toContain("Fast address-book saving")
    expect(html).toContain("Lead capture and follow-up")
    expect(html).toContain("NFC and weak-signal events")
    expect(html).toContain("Team controls")
    expect(html).toContain("utm_source=paper_card&amp;utm_medium=qr&amp;utm_campaign=networking")
    expect(html).toContain("utm_content")
    expect(html).toContain("Review referrer reports too")
    expect(html).toContain("the visit may look direct")
    expect(html).toContain("A simple decision rule")
  })

  it("renders search metadata, article structured data, and the reader action", () => {
    const html = renderToStaticMarkup(<DigitalBusinessCardVsWebsitePage />)

    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-16")
    expect(html).toContain('href="/register"')
    expect(html).toContain("Build your free personal website")
    expect(metadata.alternates?.canonical).toBe("/blog/digital-business-card-vs-website")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("digital business card vs website")
    expect(metadata.description?.toLowerCase()).toContain("digital business card vs website")
  })
})
