import { readFileSync } from "node:fs"
import { isIP } from "node:net"
import path from "node:path"
import { gunzipSync } from "node:zlib"
import { Reader, type CountryResponse } from "mmdb-lib"

let database: Reader<CountryResponse> | undefined

export function visitorCountry(headers: Headers): string | null {
  // Traefik appends the peer address. Earlier entries may be supplied by the client.
  const address = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()
  if (!address || !isIP(address)) return null

  try {
    database ??= new Reader<CountryResponse>(
      gunzipSync(readFileSync(path.join(process.cwd(), "data/dbip/dbip-country-lite.mmdb.gz"))),
    )
    return database.get(address)?.country?.iso_code ?? null
  } catch {
    return null
  }
}
