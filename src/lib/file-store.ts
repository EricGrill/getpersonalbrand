import { AwsClient } from "aws4fetch"

// Our own S3 store (RustFS on lando). The key works only inside this site's bucket.
// Anyone with a file's exact URL can read it.
const DEFAULT_ENDPOINT = "https://files.chainbytes.com"

export function fileStoreConfigured(): boolean {
  const { FILES_S3_BUCKET, FILES_S3_ACCESS_KEY_ID, FILES_S3_SECRET_ACCESS_KEY } = process.env
  return Boolean(FILES_S3_BUCKET?.trim() && FILES_S3_ACCESS_KEY_ID?.trim() && FILES_S3_SECRET_ACCESS_KEY?.trim())
}

function baseUrl() {
  return `${process.env.FILES_S3_ENDPOINT || DEFAULT_ENDPOINT}/${process.env.FILES_S3_BUCKET}/`
}

async function send(url: string, init: { method: string; headers?: Record<string, string>; body?: Buffer<ArrayBuffer> }) {
  const client = new AwsClient({
    accessKeyId: process.env.FILES_S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.FILES_S3_SECRET_ACCESS_KEY!,
    service: "s3",
    region: "us-east-1",
  })
  // Sign, then send with plain fetch: client.fetch() drops Content-Length inside Next.js and the store refuses that.
  const signed = await client.sign(url, init)
  const response = await fetch(url, {
    method: init.method, headers: signed.headers, body: init.body, cache: "no-store", signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error(`File store ${init.method} failed: HTTP ${response.status}`)
}

/** Stores a file and returns its public URL. */
export async function putFile(pathname: string, body: Buffer<ArrayBuffer>, contentType: string): Promise<string> {
  const url = baseUrl() + pathname
  await send(url, {
    method: "PUT",
    headers: { "content-type": contentType, "cache-control": "public, max-age=31536000, immutable" },
    body,
  })
  return url
}

/** Deletes a file. Deleting one that is already gone succeeds; URLs outside our bucket are ignored. */
export async function deleteFile(url: string): Promise<void> {
  if (url.startsWith(baseUrl())) await send(url, { method: "DELETE" })
}
