import { crc32 } from "node:zlib"

const LOCAL_SIG = 0x04034b50
const CENTRAL_SIG = 0x02014b50
const END_SIG = 0x06054b50

export type ZipEntry = { name: string; data: Buffer }

function dosDateTime(date = new Date()) {
  const time = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | ((Math.floor(date.getSeconds() / 2)) & 0x1f)
  const day = (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0xf) << 5) | (date.getDate() & 0x1f)
  return { time, day }
}

function u16(value: number) {
  const buf = Buffer.alloc(2)
  buf.writeUInt16LE(value)
  return buf
}

function u32(value: number) {
  const buf = Buffer.alloc(4)
  buf.writeUInt32LE(value >>> 0)
  return buf
}

/** Uncompressed ZIP (store method). Enough for a JSON export plus image files. */
export function createZip(entries: ZipEntry[]): Buffer {
  const { time, day } = dosDateTime()
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0

  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8")
    const data = entry.data
    const crc = crc32(data) >>> 0
    const local = Buffer.concat([
      u32(LOCAL_SIG), u16(20), u16(0), u16(0), u16(time), u16(day),
      u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0),
      name, data,
    ])
    const central = Buffer.concat([
      u32(CENTRAL_SIG), u16(20), u16(20), u16(0), u16(0), u16(time), u16(day),
      u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0),
      u16(0), u16(0), u32(0), u32(offset), name,
    ])
    locals.push(local)
    centrals.push(central)
    offset += local.length
  }

  const centralDir = Buffer.concat(centrals)
  const end = Buffer.concat([
    u32(END_SIG), u16(0), u16(0), u16(entries.length), u16(entries.length),
    u32(centralDir.length), u32(offset), u16(0),
  ])
  return Buffer.concat([...locals, centralDir, end])
}

export function readZip(archive: Buffer): ZipEntry[] {
  if (archive.length < 22) throw new Error("Invalid zip archive")
  let end = archive.length - 22
  while (end >= 0 && archive.readUInt32LE(end) !== END_SIG) end -= 1
  if (end < 0) throw new Error("Invalid zip archive")
  const count = archive.readUInt16LE(end + 10)
  let cursor = archive.readUInt32LE(end + 16)
  const files: ZipEntry[] = []

  for (let i = 0; i < count; i += 1) {
    if (cursor + 46 > archive.length || archive.readUInt32LE(cursor) !== CENTRAL_SIG) {
      throw new Error("Invalid zip archive")
    }
    const method = archive.readUInt16LE(cursor + 10)
    const compressed = archive.readUInt32LE(cursor + 20)
    const nameLen = archive.readUInt16LE(cursor + 28)
    const extraLen = archive.readUInt16LE(cursor + 30)
    const commentLen = archive.readUInt16LE(cursor + 32)
    const localOffset = archive.readUInt32LE(cursor + 42)
    const name = archive.subarray(cursor + 46, cursor + 46 + nameLen).toString("utf8")
    if (method !== 0) throw new Error("Unsupported zip compression")
    if (localOffset + 30 > archive.length || archive.readUInt32LE(localOffset) !== LOCAL_SIG) {
      throw new Error("Invalid zip archive")
    }
    const localNameLen = archive.readUInt16LE(localOffset + 26)
    const localExtraLen = archive.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLen + localExtraLen
    files.push({ name, data: Buffer.from(archive.subarray(dataStart, dataStart + compressed)) })
    cursor += 46 + nameLen + extraLen + commentLen
  }
  return files
}
