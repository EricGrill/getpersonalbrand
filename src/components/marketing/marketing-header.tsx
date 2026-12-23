import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { MarketingHeaderNav } from "./marketing-header-nav"

export { BrandMark } from "./brand-mark"

export async function MarketingHeader() {
  const session = await getServerSession(authOptions)
  return <MarketingHeaderNav signedIn={Boolean(session)} />
}
