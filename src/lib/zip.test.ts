import { describe, expect, it } from "vitest"
import { createZip, readZip } from "./zip"

describe("zip store archives", () => {
  it("round-trips named files without changing their bytes", () => {
    const archive = createZip([
      { name: "site.json", data: Buffer.from('{"blocks":[]}') },
      { name: "images/hero.png", data: Buffer.from([0x89, 0x50, 0x4e, 0x47]) },
    ])
    expect(readZip(archive)).toEqual([
      { name: "site.json", data: Buffer.from('{"blocks":[]}') },
      { name: "images/hero.png", data: Buffer.from([0x89, 0x50, 0x4e, 0x47]) },
    ])
  })

  it("rejects a truncated archive", () => {
    expect(() => readZip(Buffer.from("not a zip"))).toThrow(/zip/i)
  })
})
