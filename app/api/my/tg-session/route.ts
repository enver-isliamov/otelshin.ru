import crypto from "crypto"
import { NextRequest, NextResponse } from "next/server"
import {
  supabaseAdminFetch,
  attachSessionCookie,
  findClientOrdersByPhone,
  isAdminChatId,
} from "@/lib/my-session"
import { normalizePhoneLast10 } from "@/lib/my-cabinet"

const BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "OtelshinBot"
const SESSION_EXPIRY_MS = 5 * 60 * 1000 // 5 minutes

/**
 * POST /api/my/tg-session
 * Создаёт одноразовую сессию авторизации через Telegram-бота в bot_sessions.
 */
export async function POST(req: NextRequest) {
  try {
    let expectedPhone = ""
    try {
      const body = await req.json()
      expectedPhone = normalizePhoneLast10(String(body?.phone || ""))
    } catch {
      // phone is optional
    }

    const sessionId = crypto.randomBytes(8).toString("hex")
    const authKey = `auth_${sessionId}`
    const nowIso = new Date().toISOString()

    const payload = {
      chat_id: authKey,
      state: "pending",
      data: {
        expectedPhone,
        createdAt: Date.now(),
      },
      updated_at: nowIso,
    }

    const res = await supabaseAdminFetch("bot_sessions", {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error("Failed to create bot_session:", res.status, errText)
      return NextResponse.json(
        { error: "Не удалось создать сессию Telegram" },
        { status: 502 }
      )
    }

    return NextResponse.json({
      sessionId,
      botUrl: `https://t.me/${BOT_USERNAME}?start=${authKey}`,
    })
  } catch (err) {
    console.error("POST /api/my/tg-session error:", err)
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 })
  }
}

/**
 * GET /api/my/tg-session?id=<sessionId>
 * Проверяет, подтвердил ли клиент номер телефона через @OtelshinBot.
 * При успешном подтверждении выставляет HttpOnly cookie прямо в основном браузере!
 */
export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("id") || ""
    if (!/^[a-f0-9]{16}$/.test(sessionId)) {
      return NextResponse.json({ status: "invalid" }, { status: 400 })
    }

    const authKey = `auth_${sessionId}`
    const res = await supabaseAdminFetch(
      `bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}&select=chat_id,state,data,updated_at`
    )

    if (!res.ok) {
      return NextResponse.json({ status: "error" }, { status: 502 })
    }

    const rows: any[] = await res.json()
    if (!rows || rows.length === 0) {
      return NextResponse.json({ status: "expired" })
    }

    const session = rows[0]
    const createdAt = Number(session.data?.createdAt || 0)
    if (createdAt && Date.now() - createdAt > SESSION_EXPIRY_MS) {
      await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
        method: "DELETE",
      })
      return NextResponse.json({ status: "expired" })
    }

    if (session.state === "verified" && session.data?.phoneLast10) {
      const phoneLast10 = String(session.data.phoneLast10)
      const isAdmin = isAdminChatId(session.data?.tgChatId)
      const { activeOrder, historyOrders } = await findClientOrdersByPhone(phoneLast10)

      // Clean up one-time auth session
      await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
        method: "DELETE",
      })

      if (!activeOrder && !isAdmin) {
        return NextResponse.json({
          status: "not_found",
          phoneLast10,
        })
      }

      const response = NextResponse.json({
        status: "verified",
        isAdmin,
        activeOrder,
        historyOrders,
      })
      attachSessionCookie(response, phoneLast10, isAdmin)
      if (isAdmin) {
        const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || ""
        response.cookies.set("otelshin_no_track", "1", {
          path: "/",
          maxAge: 365 * 24 * 60 * 60,
          sameSite: "lax",
          ...(host.endsWith("otelshin.ru") ? { domain: ".otelshin.ru" } : {}),
        })
      }
      return response
    }

    if (session.state === "not_found") {
      const phoneLast10 = String(session.data?.phoneLast10 || "")
      await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
        method: "DELETE",
      })
      return NextResponse.json({
        status: "not_found",
        phoneLast10,
      })
    }

    if (session.state === "mismatch") {
      await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
        method: "DELETE",
      })
      return NextResponse.json({ status: "mismatch" })
    }

    return NextResponse.json({ status: "pending" })
  } catch (err) {
    console.error("GET /api/my/tg-session error:", err)
    return NextResponse.json({ status: "error" }, { status: 500 })
  }
}
