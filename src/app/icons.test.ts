import sharp from "sharp"
import { expect, it } from "vitest"

it.each([
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
] as const)("serves %s at its advertised size", async (file, size) => {
  expect(await sharp(`public/${file}`).metadata()).toMatchObject({
    format: "png",
    width: size,
    height: size,
  })
})
