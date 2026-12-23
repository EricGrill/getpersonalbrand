import sharp from "sharp"
import { expect, it } from "vitest"
import { cleanImage } from "./clean-image"

const picture = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#c03020" } })

it("removes GPS position but keeps the photo upright", async () => {
  const photo = await picture(40, 20).jpeg()
    .withExif({ IFD0: { Make: "SecretPhone" }, IFD3: { GPSLatitude: "39/1 57/1 0/1", GPSLatitudeRef: "N" } })
    .withMetadata({ orientation: 6 }).toBuffer()
  const tagged = await sharp(photo).withExifMerge({ IFD0: { Make: "SecretPhone" } }).toBuffer()
  expect(tagged.includes("SecretPhone")).toBe(true)
  const clean = await cleanImage(photo, "jpg")
  expect(await sharp(clean).metadata()).toMatchObject({ format: "jpeg", width: 20, height: 40 })
  const metadata = await sharp(clean).metadata()
  expect([metadata.exif, metadata.xmp, metadata.iptc, metadata.orientation]).toEqual([undefined, undefined, undefined, undefined])
  expect((await cleanImage(tagged, "jpg")).includes("SecretPhone")).toBe(false)
})

it("shrinks large pictures and drops anything hidden after the image", async () => {
  const png = Buffer.concat([await picture(3000, 1500).png().toBuffer(), Buffer.from("<script>alert(1)</script>")])
  const clean = await cleanImage(png, "png")
  expect(await sharp(clean).metadata()).toMatchObject({ format: "png", width: 2000, height: 1000 })
  expect(clean.includes("<script>")).toBe(false)
})

it("keeps animations moving", async () => {
  const frames = await Promise.all(["#f00", "#0f0", "#00f"].map((background) =>
    sharp({ create: { width: 10, height: 10, channels: 3, background } }).png().toBuffer()))
  const gif = await sharp(frames, { join: { animated: true } }).gif().toBuffer()
  expect((await sharp(await cleanImage(gif, "gif")).metadata()).pages).toBe(3)
})

it("rejects pixel bombs and damaged files, then keeps working", async () => {
  await expect(cleanImage(await picture(9000, 9000).png().toBuffer(), "png")).rejects.toThrow()
  await expect(cleanImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]), "png")).rejects.toThrow()
  expect((await cleanImage(await picture(5, 5).webp().toBuffer(), "webp")).byteLength).toBeGreaterThan(0)
})
