import { describe, expect, it } from "vitest"
import { qrSvg, shareQrPayload } from "./qr-code"

describe("share QR codes", () => {
  it("encodes the canonical URL without tracking parameters", () => {
    expect(shareQrPayload("https://getpersonalbrand.com/site/alice?utm_source=qr&utm_medium=print"))
      .toBe("https://getpersonalbrand.com/site/alice")
  })

  it("renders a client-side SVG QR for the canonical URL", () => {
    const svg = qrSvg("https://getpersonalbrand.com/site/alice")
    expect(svg).toContain("<svg")
    expect(svg).toMatch(/viewBox="0 0 \d+ \d+"/)
    expect(svg).toContain('fill="#ffffff"')
    expect(svg).not.toContain("utm_")
  })
})
