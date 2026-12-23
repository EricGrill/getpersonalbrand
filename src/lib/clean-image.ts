import sharp from "sharp"
import type { DetectedImageType } from "./uploads"

const MAX_PIXELS = 50_000_000 // a 48 MP phone photo; for animations, all frames together
const MAX_SIDE = 2000
let queue: Promise<unknown> = Promise.resolve()

/**
 * Re-encodes an image: drops GPS position and other metadata (uploads are public), anything hidden after
 * the picture, and oversized dimensions. Throws when the file is not a readable image.
 */
export function cleanImage(bytes: Uint8Array, ext: DetectedImageType["ext"]): Promise<Buffer<ArrayBuffer>> {
  // One at a time: a large photo takes up to 150 MB and the container has 512 MB.
  const result = queue.then(() => reencode(bytes, ext))
  queue = result.catch(() => undefined)
  return result
}

async function reencode(bytes: Uint8Array, ext: DetectedImageType["ext"]): Promise<Buffer<ArrayBuffer>> {
  const input = { limitInputPixels: MAX_PIXELS }
  const pages = (await sharp(bytes, input).metadata()).pages ?? 1
  const image = pages > 1
    ? sharp(bytes, { ...input, animated: true })
    : sharp(bytes, input).autoOrient() // the rotation is stored in the metadata that gets dropped
  return Buffer.from(await image
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .toFormat(ext === "jpg" ? "jpeg" : ext, ext === "jpg" || ext === "webp" ? { quality: 85 } : {})
    .toBuffer())
}
