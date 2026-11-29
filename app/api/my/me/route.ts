import { NextRequest, NextResponse } from "next/server"
import { getSessionFromCookies, findClientOrdersByPhone, clearSessionCookie } from "@/lib/my-session"

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ authenticated: false })
    }

    const { activeOrder, historyOrders } = await findClientOrdersByPhone(session.phoneLast10)
    if (!activeOrder && !session.isAdmin) {
      const res = NextResponse.json({ authenticated: false })
      clearSessionCookie(res)
      return res
    }

    const res = NextResponse.json({
      authenticated: true,
      isAdmin: session.isAdmin,
      activeOrder,
      historyOrders,
    })
    if (session.isAdmin && req.cookies.get("otelshin_no_track")?.value !== "1") {
      const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || ""
      res.cookies.set("otelshin_no_track", "1", {
        path: "/",
        maxAge: 365 * 24 * 60 * 60,
        sameSite: "lax",
        ...(host.endsWith("otelshin.ru") ? { domain: ".otelshin.ru" } : {}),
      })
    }
    return res
  } catch (err) {
    console.error("GET /api/my/me error:", err)
    return NextResponse.json({ error: "Ошибка проверки сессии" }, { status: 500 })
  }
}
