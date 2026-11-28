import { NextRequest, NextResponse } from "next/server"

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
}

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone()
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || ""

  // Rewrite my.otelshin.ru (and my.localhost) to /my
  if (host.startsWith("my.")) {
    // Allow static files in public/
    if (/\.[a-zA-Z0-9]+$/.test(url.pathname)) {
      return NextResponse.next()
    }
    if (!url.pathname.startsWith("/my")) {
      url.pathname = `/my${url.pathname === "/" ? "" : url.pathname}`
      return NextResponse.rewrite(url)
    }
  }

  return NextResponse.next()
}
