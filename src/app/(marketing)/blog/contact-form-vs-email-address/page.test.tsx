import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import ContactFormVsEmailPage, { metadata } from "./page"

describe("contact form vs email address article", () => {
  it("answers the decision with both options and compares spam, trust, and friction", () => {
    const html = renderToStaticMarkup(<ContactFormVsEmailPage />)

    expect(html).toContain("Contact form vs email address: what belongs on your personal site?")
    expect(html).toContain("Use a form for convenience and an alias for choice")
    expect(html).toContain("Spam exposure")
    expect(html).toContain("Visitor friction")
    expect(html).toContain("Neither option is spam-proof")
    expect(html).toContain("WPForms")
    expect(html).toContain("vendor perspective")
    expect(html).toContain("David Bushell wrote")
    expect(html).toContain("Dan Q reported approximately the same amount of spam")
    expect(html).toContain("individual experiences, not a controlled study")
  })

  it("explains trust, public aliases, and obfuscation trade-offs with sources", () => {
    const html = renderToStaticMarkup(<ContactFormVsEmailPage />)

    expect(html).toContain("why it can feel like a black hole")
    expect(html).toContain("when to expect a reply")
    expect(html).toContain("Nielsen Norman Group")
    expect(html).toContain("not personal sites")
    expect(html).toContain("use an alias before you obfuscate it")
    expect(html).toContain("does not make the address secret")
    expect(html).toContain("Never make an image the only way")
    expect(html).toContain("https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/")
    expect(html).toContain("https://www.w3.org/blog/2008/09/email_address_obfuscation/")
  })

  it("documents the actual GPB form, inbox, notification, and spam-check behavior", () => {
    const html = renderToStaticMarkup(<ContactFormVsEmailPage />)

    expect(html).toContain("Show contact form")
    expect(html).toContain("Message sent. Thank you.")
    expect(html).toContain("hidden honeypot field")
    expect(html).toContain("Rate limits restrict repeated submissions")
    expect(html).toContain("passes the spam checks is stored in your GPB inbox")
    expect(html).toContain("reply-to address")
    expect(html).toContain("does not send visitors an automatic email receipt")
    expect(html).toContain("Do not mark form notifications as spam")
    expect(html).toContain("New message from your GetPersonalBrand site")
    expect(html).toContain('href="/register"')
    expect(html).toContain("Add a contact form to your free site")
  })

  it("includes canonical, article, and structured metadata", () => {
    const html = renderToStaticMarkup(<ContactFormVsEmailPage />)

    expect(metadata.alternates?.canonical).toBe("/blog/contact-form-vs-email-address")
    expect(metadata.keywords).toContain("contact form vs email address")
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "https://getpersonalbrand.com/blog/contact-form-vs-email-address",
      publishedTime: "2026-12-16T00:00:00.000Z",
    })
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
  })
})
