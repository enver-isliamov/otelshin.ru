import { NextRequest, NextResponse } from "next/server"
import {
  supabaseAdminFetch,
  attachSessionCookie,
  checkRateLimit,
  findClientOrdersByPhone,
} from "@/lib/my-session"
import { normalizePhoneLast10 } from "@/lib/my-cabinet"

/**
 * POST /api/my/magic
 * Поддерживает два безопасных способа входа без Telegram:
 * 1) { token: "..." } — по персональной Magic-ссылке ?k=...
 * 2) { phone: "...", code: "123456" } — по номеру телефона + 6-значному коду доступа (с Rate Limit)
 */
export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown"

    const rate = checkRateLimit(`magic:${ip}`, 5, 10 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Слишком много попыток входа. Попробуйте снова через ${Math.ceil(
            rate.retryAfterSec / 60
          )} мин.`,
        },
        { status: 429 }
      )
    }

    const body = await req.json()
    const token = String(body?.token || "").trim()
    const rawPhone = String(body?.phone || "").trim()
    const code = String(body?.code || "").replace(/\D/g, "").trim()

    // Mode 1: Magic Link Token
    if (token) {
      if (!/^[a-f0-9]{10,32}$/.test(token)) {
        return NextResponse.json(
          { error: "Недействительная ссылка доступа" },
          { status: 401 }
        )
      }

      const res = await supabaseAdminFetch(
        `clients?data->>access_token=eq.${encodeURIComponent(token)}&select=id,phone,data`
      )
      if (!res.ok) {
        return NextResponse.json({ error: "Ошибка проверки ссылки" }, { status: 502 })
      }
      const rows: any[] = await res.json()
      if (!rows || rows.length === 0) {
        return NextResponse.json(
          { error: "Персональная ссылка не найдена или устарела" },
          { status: 401 }
        )
      }

      const row = rows[0]
      const phoneLast10 = normalizePhoneLast10(row.phone || row.data?.["Телефон"] || "")
      const { activeOrder, historyOrders } = await findClientOrdersByPhone(phoneLast10)
      if (!activeOrder) {
        return NextResponse.json({ error: "Карточка клиента не найдена" }, { status: 404 })
      }

      const response = NextResponse.json({
        success: true,
        activeOrder,
        historyOrders,
      })
      attachSessionCookie(response, phoneLast10)
      return response
    }

    // Mode 2: Phone + 6-digit access code
    const phoneLast10 = normalizePhoneLast10(rawPhone)
    if (phoneLast10.length < 10 || code.length !== 6) {
      return NextResponse.json(
        { error: "Введите номер телефона и 6-значный код доступа" },
        { status: 400 }
      )
    }

    const { matchedRows, activeOrder, historyOrders } = await findClientOrdersByPhone(phoneLast10)
    if (matchedRows.length === 0 || !activeOrder) {
      // Neutral error so attackers cannot enumerate phone numbers
      return NextResponse.json(
        { error: "Неверный номер телефона или код доступа" },
        { status: 401 }
      )
    }

    const hasValidCode = matchedRows.some(
      (r) => String(r.data?.access_code || "").trim() === code
    )
    if (!hasValidCode) {
      return NextResponse.json(
        { error: "Неверный номер телефона или код доступа" },
        { status: 401 }
      )
    }

    const response = NextResponse.json({
      success: true,
      activeOrder,
      historyOrders,
    })
    attachSessionCookie(response, phoneLast10)
    return response
  } catch (err) {
    console.error("POST /api/my/magic error:", err)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
