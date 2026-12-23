import { NextResponse } from "next/server"
import { findNames } from "@/lib/name-finder"
import { RefusedBrief } from "@/lib/name-finder/ai"
import { aiAllowance, fromOwnPage, overLimit, withSlot } from "@/lib/name-finder/guard"
import { nameRequestSchema } from "@/lib/name-finder/names"
import { clientIp } from "@/lib/rate-limit"
import { readJson, requestError } from "@/lib/validation/request"

const fail = (status: number, error: string) => NextResponse.json({ error }, { status })

export async function POST(req: Request) {
  try {
    if (!fromOwnPage(req)) return fail(403, "Please use the name finder on our website.")
    const request = nameRequestSchema.parse(await readJson(req))
    const limited = await overLimit(clientIp(req.headers))
    if (limited) return fail(429, limited)
    const results = await withSlot(async () => findNames(request, await aiAllowance()))
    return results ? NextResponse.json(results) : fail(503, "Lots of people are searching right now. Please try again in a moment.")
  } catch (error) {
    if (error instanceof RefusedBrief) return fail(422, error.message)
    return requestError(error, "Could not find names. Please try again.")
  }
}
