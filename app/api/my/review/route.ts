import { NextRequest, NextResponse } from "next/server"
import { getSessionFromCookies, findClientOrdersByPhone, supabaseAdminFetch } from "@/lib/my-session"

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 })
    }

    const body = await req.json()
    const rating = Math.min(5, Math.max(1, Number(body?.rating || 5)))
    const text = String(body?.text || "").trim().slice(0, 1000)

    if (text.length < 5) {
      return NextResponse.json(
        { error: "Напишите хотя бы пару слов в отзыве" },
        { status: 400 }
      )
    }

    const { matchedRows, activeOrder } = await findClientOrdersByPhone(session.phoneLast10)
    const clientName = activeOrder?.name || "Клиент"
    const contract = activeOrder?.contract || "—"

    // Log review to history table in Supabase
    if (matchedRows[0]?.id) {
      try {
        await supabaseAdminFetch("history", {
          method: "POST",
          body: JSON.stringify({
            client_id: matchedRows[0].id,
            action: "review_submitted",
            details: `Оценка: ${rating}★ | ${text}`,
            user_name: clientName,
            created_at: new Date().toISOString(),
          }),
        })
      } catch (e) {
        console.warn("Could not save review to history:", e)
      }
    }

    // Notify admin in Telegram
    const tgToken = process.env.TELEGRAM_BOT_TOKEN
    const tgChatId = process.env.TELEGRAM_CHAT_ID || "96609347"
    if (tgToken && tgChatId) {
      try {
        const stars = "⭐".repeat(rating)
        await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: tgChatId,
            parse_mode: "HTML",
            text: `📝 <b>Новый отзыв из Личного кабинета!</b>\n\n👤 <b>Клиент:</b> ${clientName}\n📞 <b>Телефон:</b> +7${session.phoneLast10}\n📄 <b>Договор:</b> ${contract}\n${stars} (${rating}/5)\n\n<blockquote>${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</blockquote>`,
          }),
        })
      } catch (e) {
        console.warn("Telegram review notify failed:", e)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("POST /api/my/review error:", err)
    return NextResponse.json({ error: "Ошибка при сохранении отзыва" }, { status: 500 })
  }
}
