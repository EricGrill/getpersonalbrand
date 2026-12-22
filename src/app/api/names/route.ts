import { NextResponse } from "next/server"
import { findNames } from "@/lib/name-finder"
import { nameRequestSchema } from "@/lib/name-finder/names"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { readJson, requestError } from "@/lib/validation/request"

const HOUR = 60 * 60
const IP_LIMIT = 20
// Protects the AI server and the registries when many addresses are used at once.
const TOTAL_DAILY_LIMIT = 1000

export async function POST(req: Request) {
  try {
    const request = nameRequestSchema.parse(await readJson(req))
    const perIp = await rateLimit({ key: `names:ip:${clientIp(req.headers)}`, limit: IP_LIMIT, windowSeconds: HOUR })
    if (!perIp.ok) {
      return NextResponse.json({ error: "That is a lot of names. Please try again in an hour." }, { status: 429 })
    }
    const total = await rateLimit({ key: "names:all", limit: TOTAL_DAILY_LIMIT, windowSeconds: 24 * HOUR })
    if (!total.ok) {
      return NextResponse.json({ error: "The name finder is very busy today. Please try again tomorrow." }, { status: 429 })
    }
    return NextResponse.json(await findNames(request))
  } catch (error) {
    return requestError(error, "Could not find names. Please try again.")
  }
}
