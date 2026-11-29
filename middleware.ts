import { NextRequest, NextResponse } from "next/server"

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
}

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone()
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || ""
  const cookieDomain = host.endsWith("otelshin.ru") ? ".otelshin.ru" : undefined

  // Toggle Metrika exclusion cookie via ?notrack=1 / ?notrack=0
  const noTrackParam = url.searchParams.get("notrack")
  if (noTrackParam === "1" || noTrackParam === "0") {
    url.searchParams.delete("notrack")
    const res = NextResponse.redirect(url)
    if (noTrackParam === "1") {
      res.cookies.set("otelshin_no_track", "1", {
        path: "/",
        maxAge: 365 * 24 * 60 * 60,
        sameSite: "lax",
        ...(cookieDomain ? { domain: cookieDomain } : {}),
      })
    } else {
      res.cookies.set("otelshin_no_track", "", {
        path: "/",
        maxAge: 0,
        sameSite: "lax",
        ...(cookieDomain ? { domain: cookieDomain } : {}),
      })
    }
    return res
  }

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
