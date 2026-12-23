import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { deleteFile, putFile } from "./file-store"
import { cleanImage } from "./clean-image"
import { prisma } from "./prisma"
import {
  deleteAllUploads,
  deleteUserUpload,
  detectImageType,
  MAX_TOTAL_UPLOAD_BYTES,
  MAX_UPLOAD_BYTES,
  MAX_USER_UPLOAD_BYTES,
  MAX_USER_UPLOAD_COUNT,
  uploadsConfigured,
  uploadUserImage,
} from "./uploads"

vi.mock("./file-store", async (importOriginal) => ({
  ...await importOriginal<typeof import("./file-store")>(),
  putFile: vi.fn(),
  deleteFile: vi.fn(),
}))
// Image processing has its own tests, with real pictures.
vi.mock("./clean-image", () => ({ cleanImage: vi.fn(async (bytes: Uint8Array) => Buffer.from(bytes)) }))

vi.mock("./prisma", () => ({
  prisma: {
    upload: {
      aggregate: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
    site: { findUnique: vi.fn() },
  },
}))

const putMock = vi.mocked(putFile)
const delMock = vi.mocked(deleteFile)
const aggregateMock = vi.mocked(prisma.upload.aggregate)
const createMock = vi.mocked(prisma.upload.create)
const findUniqueMock = vi.mocked(prisma.upload.findUnique)
const findManyMock = vi.mocked(prisma.upload.findMany)
const deleteMock = vi.mocked(prisma.upload.delete)
const deleteManyMock = vi.mocked(prisma.upload.deleteMany)

const siteMock = vi.mocked(prisma.site.findUnique)

const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
])
const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])
const GIF_BYTES = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00])
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
])
const SVG_BYTES = new TextEncoder().encode(
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"></svg>',
)

beforeEach(() => {
  for (const name of ["BUCKET", "ACCESS_KEY_ID", "SECRET_ACCESS_KEY"]) vi.stubEnv(`FILES_S3_${name}`, "getpersonalbrand")
  putMock.mockReset()
  delMock.mockReset()
  aggregateMock.mockReset()
  createMock.mockReset()
  findUniqueMock.mockReset()
  findManyMock.mockReset().mockResolvedValue([])
  siteMock.mockReset().mockResolvedValue(null)
  deleteMock.mockReset()
  deleteManyMock.mockReset()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("uploadsConfigured", () => {
  it("needs the bucket and both halves of the key", () => {
    expect(uploadsConfigured()).toBe(true)
    vi.stubEnv("FILES_S3_SECRET_ACCESS_KEY", " ")
    expect(uploadsConfigured()).toBe(false)
  })
})

describe("detectImageType", () => {
  it("recognizes JPEG, PNG, GIF, and WebP by magic bytes", () => {
    expect(detectImageType(JPEG_BYTES)).toEqual({
      contentType: "image/jpeg",
      ext: "jpg",
    })
    expect(detectImageType(PNG_BYTES)).toEqual({
      contentType: "image/png",
      ext: "png",
    })
    expect(detectImageType(GIF_BYTES)).toEqual({
      contentType: "image/gif",
      ext: "gif",
    })
    expect(detectImageType(WEBP_BYTES)).toEqual({
      contentType: "image/webp",
      ext: "webp",
    })
  })

  it("rejects SVG, plain text, and RIFF non-WebP buffers", () => {
    expect(detectImageType(SVG_BYTES)).toBeNull()
    expect(detectImageType(new TextEncoder().encode("not an image"))).toBeNull()
    expect(
      detectImageType(
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
        ]),
      ),
    ).toBeNull()
  })
})

describe("uploadUserImage", () => {
  it("stores a valid image on the file store under u/<userId>/<random>.<ext> and creates an Upload row", async () => {
    aggregateMock.mockResolvedValue({
      _count: { _all: 2 },
      _sum: { size: 1024 },
      _avg: null,
      _min: null,
      _max: null,
    } as never)

    putMock.mockImplementation(async (pathname) => `https://files.chainbytes.com/getpersonalbrand/${pathname}`)

    createMock.mockImplementation((({ data }) =>
      Promise.resolve({
        id: "upload-1",
        userId: data.userId,
        url: data.url,
        pathname: data.pathname,
        size: data.size,
        contentType: data.contentType,
        createdAt: new Date("2026-11-28T00:00:00Z"),
      }) as never))

    const file = new File([PNG_BYTES], "avatar.png", { type: "image/png" })
    const result = await uploadUserImage({ userId: "user-123", file })

    expect(putMock).toHaveBeenCalledTimes(1)
    const [pathname, , contentType] = putMock.mock.calls[0]
    expect(pathname).toMatch(/^u\/user-123\/[0-9a-f-]{36}\.png$/)
    expect(contentType).toBe("image/png")
    expect(createMock).toHaveBeenCalledWith({
      data: {
        userId: "user-123",
        url: `https://files.chainbytes.com/getpersonalbrand/${pathname}`,
        pathname,
        size: PNG_BYTES.byteLength,
        contentType: "image/png",
      },
    })
    expect(result.url).toBe(
      `https://files.chainbytes.com/getpersonalbrand/${pathname}`,
    )
  })

  it("rejects wrong file type disguised by extension and contentType", async () => {
    const disguisedSvg = new File([SVG_BYTES], "innocent.png", {
      type: "image/png",
    })

    await expect(
      uploadUserImage({ userId: "user-123", file: disguisedSvg }),
    ).rejects.toMatchObject({
      code: "WRONG_TYPE",
      status: 415,
    })

    expect(putMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it("rejects files larger than 4 MB", async () => {
    const oversized = new Uint8Array(MAX_UPLOAD_BYTES + 1)
    oversized.set(PNG_BYTES, 0)

    await expect(
      uploadUserImage({ userId: "user-123", file: oversized }),
    ).rejects.toMatchObject({
      code: "TOO_LARGE",
      status: 413,
    })

    expect(putMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it("rejects uploads when user has reached the 50-file or 100-MB quota", async () => {
    aggregateMock.mockResolvedValue({
      _count: { _all: MAX_USER_UPLOAD_COUNT },
      _sum: { size: 1024 },
      _avg: null,
      _min: null,
      _max: null,
    } as never)

    await expect(
      uploadUserImage({ userId: "user-123", file: PNG_BYTES }),
    ).rejects.toMatchObject({
      code: "QUOTA_REACHED",
      status: 403,
    })

    aggregateMock.mockResolvedValue({
      _count: { _all: 10 },
      _sum: { size: MAX_USER_UPLOAD_BYTES - 4 },
      _avg: null,
      _min: null,
      _max: null,
    } as never)

    await expect(
      uploadUserImage({ userId: "user-123", file: PNG_BYTES }),
    ).rejects.toMatchObject({
      code: "QUOTA_REACHED",
      status: 403,
    })

    expect(putMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })
})

describe("deleteUserUpload and deleteAllUploads", () => {
  it("prevents a user from deleting another user's file", async () => {
    findUniqueMock.mockResolvedValue({
      id: "upload-other",
      userId: "owner-user",
      url: "https://files.chainbytes.com/getpersonalbrand/u/owner-user/a.png",
      pathname: "u/owner-user/a.png",
      size: 120,
      contentType: "image/png",
      createdAt: new Date(),
    })

    await expect(
      deleteUserUpload({
        userId: "attacker-user",
        url: "https://files.chainbytes.com/getpersonalbrand/u/owner-user/a.png",
      }),
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    })

    expect(delMock).not.toHaveBeenCalled()
    expect(deleteMock).not.toHaveBeenCalled()
  })

  it("deletes all uploads for a user from the file store and Prisma", async () => {
    findManyMock.mockResolvedValue([
      {
        id: "u1",
        url: "https://files.chainbytes.com/getpersonalbrand/u/user-1/one.png",
      },
      {
        id: "u2",
        url: "https://files.chainbytes.com/getpersonalbrand/u/user-1/two.jpg",
      },
    ] as never)
    delMock.mockResolvedValue(undefined)
    deleteManyMock.mockResolvedValue({ count: 2 })

    await expect(deleteAllUploads("user-1")).resolves.toEqual({ deleted: 2 })
    expect(delMock.mock.calls).toEqual([
      [      "https://files.chainbytes.com/getpersonalbrand/u/user-1/one.png"],
      [      "https://files.chainbytes.com/getpersonalbrand/u/user-1/two.jpg"],
    ])
    expect(deleteManyMock).toHaveBeenCalledWith({ where: { userId: "user-1" } })
  })

  it("keeps the file while the published page still shows it", async () => {
    const url = "https://files.chainbytes.com/getpersonalbrand/u/user-1/live.png"
    findUniqueMock.mockResolvedValue({ id: "u1", userId: "user-1", url } as never)
    siteMock.mockResolvedValue({ publishedContent: [{ data: { imageUrl: url } }] } as never)
    expect(await deleteUserUpload({ userId: "user-1", url })).toMatchObject({ deleted: false })
    expect(delMock).not.toHaveBeenCalled()
    expect(deleteMock).not.toHaveBeenCalled()
  })
})

describe("storage limits", () => {
  const usage = (count: number, size = 0) => ({ _count: { _all: count }, _sum: { size } }) as never

  it("frees quota by removing only images no page uses", async () => {
    aggregateMock.mockResolvedValueOnce(usage(MAX_USER_UPLOAD_COUNT)).mockResolvedValue(usage(3))
    siteMock.mockResolvedValue({ content: [{ url: "https://f/draft.png" }], publishedContent: [{ url: "https://f/live.png" }] } as never)
    findManyMock.mockResolvedValue([
      { id: "1", url: "https://f/draft.png" }, { id: "2", url: "https://f/live.png" }, { id: "3", url: "https://f/old.png" },
    ] as never)
    putMock.mockResolvedValue("https://f/new.png")
    createMock.mockResolvedValue({ id: "new" } as never)
    await expect(uploadUserImage({ userId: "user-1", file: PNG_BYTES })).resolves.toMatchObject({ id: "new" })
    expect(delMock.mock.calls).toEqual([["https://f/old.png"]])
    expect(findManyMock).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId: "user-1", createdAt: { lt: expect.any(Date) } },
    }))
  })
  it("stops when all accounts together fill the storage", async () => {
    aggregateMock.mockResolvedValueOnce(usage(0)).mockResolvedValueOnce(usage(0, MAX_TOTAL_UPLOAD_BYTES))
    await expect(uploadUserImage({ userId: "user-1", file: PNG_BYTES })).rejects.toMatchObject({ status: 507 })
    expect(putMock).not.toHaveBeenCalled()
  })
  it("refuses a file that is not a readable picture", async () => {
    vi.mocked(cleanImage).mockRejectedValueOnce(new Error("bad"))
    await expect(uploadUserImage({ userId: "user-1", file: PNG_BYTES })).rejects.toMatchObject({ status: 415 })
    expect(putMock).not.toHaveBeenCalled()
  })
})
