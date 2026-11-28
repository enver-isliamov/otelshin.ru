import { NextRequest, NextResponse } from "next/server"
import { getSessionFromCookies, findClientOrdersByPhone, supabaseAdminFetch } from "@/lib/my-session"

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 })
    }

    const body = await req.json()
    const platform = String(body?.platform || "site") // 'site' | 'yandex' | 'avito'
    const actionType = String(body?.action || "submit") // 'submit' | 'marked_done'
    const rating = Math.min(5, Math.max(1, Number(body?.rating || 5)))
    const text = String(body?.text || "").trim().slice(0, 1000)

    const { matchedRows, activeOrder } = await findClientOrdersByPhone(session.phoneLast10)
    const clientName = activeOrder?.name || "Клиент"
    const contract = activeOrder?.contract || "—"

    // Mode A: Client marked Yandex or Avito review as completed
    if (actionType === "marked_done" && (platform === "yandex" || platform === "avito")) {
      const platformLabel = platform === "yandex" ? "Яндекс.Карты" : "Авито"

      if (matchedRows[0]?.id) {
        try {
          await supabaseAdminFetch("history", {
            method: "POST",
            body: JSON.stringify({
              client_id: matchedRows[0].id,
              action: `review_${platform}_done`,
              details: `Клиент отметил, что оставил отзыв на ${platformLabel}`,
              user_name: clientName,
              created_at: new Date().toISOString(),
            }),
          })
        } catch {
          // ignore
        }
      }

      const tgToken = process.env.TELEGRAM_BOT_TOKEN
      const tgChatId = process.env.TELEGRAM_CHAT_ID || "96609347"
      if (tgToken && tgChatId) {
        try {
          await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: tgChatId,
              parse_mode: "HTML",
              text: `⭐ <b>Клиент отметил отзыв на ${platformLabel}!</b>\n\n👤 <b>Клиент:</b> ${clientName}\n📞 <b>Телефон:</b> +7${session.phoneLast10}\n📄 <b>Договор:</b> ${contract}\n\n<i>Проверьте публикацию и закрепите VIP-статус.</i>`,
            }),
          })
        } catch {
          // ignore
        }
      }

      return NextResponse.json({ success: true })
    }

    // Mode B: Site review submitted for moderation
    if (text.length < 5) {
      return NextResponse.json(
        { error: "Напишите хотя бы пару слов в отзыве" },
        { status: 400 }
      )
    }

    const reviewId = `rev_${Date.now()}`
    const role = activeOrder?.brandModel
      ? `Клиент (${activeOrder.brandModel})`
      : "Клиент ОТЕЛЬШИН"

    // Save to settings.site_reviews with status = 'pending'
    try {
      const existingRes = await supabaseAdminFetch("settings?key=eq.site_reviews&select=value")
      const existingRows: any[] = existingRes.ok ? await existingRes.json() : []
      const currentList: any[] = Array.isArray(existingRows?.[0]?.value)
        ? existingRows[0].value
        : []

      const newReview = {
        id: reviewId,
        name: clientName,
        role,
        rating,
        text,
        phoneLast10: session.phoneLast10,
        status: "pending",
        createdAt: new Date().toISOString(),
      }

      await supabaseAdminFetch("settings", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({
          key: "site_reviews",
          value: [newReview, ...currentList].slice(0, 100),
        }),
      })
    } catch (e) {
      console.warn("Could not save to settings.site_reviews:", e)
    }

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
      } catch {
        // ignore
      }
    }

    // Notify admin in Telegram with moderation buttons
    const tgToken = process.env.TELEGRAM_BOT_TOKEN
    const tgChatId = process.env.TELEGRAM_CHAT_ID || "96609347"
    if (tgToken && tgChatId) {
      try {
        const stars = "⭐".repeat(rating)
        const escapedText = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: tgChatId,
            parse_mode: "HTML",
            text: `📝 <b>Новый отзыв на модерацию!</b>\n\n👤 <b>Клиент:</b> ${clientName}\n📞 <b>Телефон:</b> +7${session.phoneLast10}\n📄 <b>Договор:</b> ${contract}\n${stars} (${rating}/5)\n\n<blockquote>${escapedText}</blockquote>`,
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "✅ Опубликовать на сайт",
                    callback_data: `approve_review:${reviewId}`,
                    style: "success",
                  },
                  {
                    text: "❌ Отклонить",
                    callback_data: `reject_review:${reviewId}`,
                    style: "danger",
                  },
                ],
              ],
            },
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
