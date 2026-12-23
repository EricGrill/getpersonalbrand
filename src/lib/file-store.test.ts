import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { deleteFile, putFile } from "./file-store"

const fetchMock = vi.fn()
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 200 })))
  vi.stubEnv("FILES_S3_BUCKET", "bucket")
  vi.stubEnv("FILES_S3_ACCESS_KEY_ID", "id")
  vi.stubEnv("FILES_S3_SECRET_ACCESS_KEY", "very-secret")
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

it("signs an upload and returns the public address", async () => {
  expect(await putFile("u/1/a.png", Buffer.from("abc"), "image/png")).toBe("https://files.chainbytes.com/bucket/u/1/a.png")
  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe("https://files.chainbytes.com/bucket/u/1/a.png")
  expect(init.headers.get("authorization")).toContain("AWS4-HMAC-SHA256 Credential=id/")
  expect(JSON.stringify([...init.headers])).not.toContain("very-secret")
  expect(init.body).toEqual(Buffer.from("abc"))
})
it("reports a refused upload", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 403 }))
  await expect(putFile("a", Buffer.from("a"), "image/png")).rejects.toThrow("403")
})
it("never sends a delete outside its bucket", async () => {
  await deleteFile("https://files.chainbytes.com/other-site/a.png")
  await deleteFile("https://example.com/a.png")
  expect(fetchMock).not.toHaveBeenCalled()
  await deleteFile("https://files.chainbytes.com/bucket/a.png")
  expect(fetchMock.mock.calls[0][1].method).toBe("DELETE")
})
