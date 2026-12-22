import type { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { NameFinder } from "./name-finder"

export const metadata: Metadata = {
  title: "Free name finder: company names with open domains",
  description: "Describe what you are building and get company name ideas with live domain availability. Free, no account needed.",
}

export default async function NamesPage() {
  const session = await getServerSession(authOptions)
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 text-[#173f35] sm:px-8 sm:py-20">
      <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl">
        Find a name you can actually get.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-[#62766d]">
        Describe your business, project or personal brand. We suggest names and check which domains are open.
      </p>
      <NameFinder signedIn={Boolean(session)} />
    </main>
  )
}
