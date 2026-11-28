import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { resolveHost } from "@/lib/host-routing"

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? request.nextUrl.host
  const decision = resolveHost(host, request.nextUrl.pathname, { method: request.method })

  switch (decision.action) {
    case "next":
      return NextResponse.next()
    case "rewrite": {
      const url = request.nextUrl.clone()
      url.pathname = decision.pathname
      return NextResponse.rewrite(url)
    }
    case "redirect": {
      const url = request.nextUrl.clone()
      url.hostname = decision.host
      return NextResponse.redirect(url, 308)
    }
    case "notFound":
      return new NextResponse("Not found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" },
      })
  }
}

export const config = {
  // Run on API routes too, so tenant hosts cannot reach auth or dashboard APIs.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
