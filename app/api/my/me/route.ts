import { NextResponse } from "next/server"
import { getSessionFromCookies, findClientOrdersByPhone, clearSessionCookie } from "@/lib/my-session"

export async function GET() {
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

    return NextResponse.json({
      authenticated: true,
      isAdmin: session.isAdmin,
      activeOrder,
      historyOrders,
    })
  } catch (err) {
    console.error("GET /api/my/me error:", err)
    return NextResponse.json({ error: "Ошибка проверки сессии" }, { status: 500 })
  }
}
