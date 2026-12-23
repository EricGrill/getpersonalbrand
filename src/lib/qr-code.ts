import { create } from "qrcode"
import { withoutTrackingParams } from "@/lib/site-url"

export function shareQrPayload(url: string): string {
  return withoutTrackingParams(url)
}

export function qrModules(url: string): { size: number; dark: boolean[][] } {
  const qr = create(shareQrPayload(url), { errorCorrectionLevel: "M" })
  const size = qr.modules.size
  const dark = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => Boolean(qr.modules.get(x, y))),
  )
  return { size, dark }
}

const QR_MARGIN = 4

export function qrSvg(url: string): string {
  const { size, dark } = qrModules(url)
  const dim = size + QR_MARGIN * 2
  const cells: string[] = [`<rect width="${dim}" height="${dim}" fill="#ffffff"/>`]
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (dark[y][x]) cells.push(`<rect x="${x + QR_MARGIN}" y="${y + QR_MARGIN}" width="1" height="1" fill="#111827"/>`)
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges">${cells.join("")}</svg>`
}

export async function qrPngBlob(url: string, pixelSize = 512): Promise<Blob> {
  const svg = qrSvg(url)
  const image = new Image()
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error("Could not render the QR code."))
      image.src = svgUrl
    })
    const canvas = document.createElement("canvas")
    canvas.width = pixelSize
    canvas.height = pixelSize
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Could not render the QR code.")
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, pixelSize, pixelSize)
    context.drawImage(image, 0, 0, pixelSize, pixelSize)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob) throw new Error("Could not render the QR code.")
    return blob
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = href
  link.download = filename
  link.click()
  URL.revokeObjectURL(href)
}
