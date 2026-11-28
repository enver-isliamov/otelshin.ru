import { NextRequest, NextResponse } from "next/server"
import { normalizePhoneLast10, mapClientRowToPublic } from "@/lib/my-cabinet"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawPhone = String(body?.phone || "").trim()
    const digits = normalizePhoneLast10(rawPhone)

    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Введите корректный 10-значный номер телефона" },
        { status: 400 }
      )
    }

    const formattedPhone = `7${digits}`
    const supabaseUrl =
      process.env.SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      "https://jmhtmsptamohfcgsokwc.supabase.co"
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY

    if (!serviceKey) {
      return NextResponse.json(
        { error: "Ошибка конфигурации сервера" },
        { status: 500 }
      )
    }

    const nowIso = new Date().toISOString()
    const newId = `c_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`

    const payload = {
      id: newId,
      name: "Новый клиент",
      phone: formattedPhone,
      status: "Ожидает обработки",
      is_archived: false,
      traffic_source: "Личный кабинет my.otelshin.ru",
      created_at: nowIso,
      updated_at: nowIso,
      data: {
        id: newId,
        "Имя клиента": "Новый клиент",
        "Телефон": formattedPhone,
        "Статус сделки": "Ожидает обработки",
        "Источник трафика": "Личный кабинет my.otelshin.ru",
        "Дата добавления": nowIso,
      },
    }

    const res = await fetch(`${supabaseUrl}/rest/v1/clients`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error("Supabase insert lead error:", res.status, errText)
      return NextResponse.json(
        { error: "Не удалось сохранить заявку. Попробуйте позвонить нам." },
        { status: 502 }
      )
    }

    const inserted = await res.json()
    const row = Array.isArray(inserted) ? inserted[0] : payload

    // Optional Telegram alert if configured
    const tgToken = process.env.TELEGRAM_BOT_TOKEN
    const tgChatId = process.env.TELEGRAM_CHAT_ID
    if (tgToken && tgChatId) {
      try {
        await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: tgChatId,
            text: `🆕 Новая заявка из Личного Кабинета (my.otelshin.ru)\n📞 Телефон: +${formattedPhone}`,
          }),
        })
      } catch (e) {
        console.warn("Telegram alert failed:", e)
      }
    }

    return NextResponse.json({
      success: true,
      activeOrder: mapClientRowToPublic(row),
    })
  } catch (err) {
    console.error("Lead API error:", err)
    return NextResponse.json(
      { error: "Ошибка при отправке заявки" },
      { status: 500 }
    )
  }
}
