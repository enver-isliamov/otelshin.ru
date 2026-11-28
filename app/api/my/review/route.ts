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
    const actionType = String(body?.action || "submit") // 'submit' | 'clicked_platform'
    const rating = Math.min(5, Math.max(1, Number(body?.rating || 5)))
    const text = String(body?.text || "").trim().slice(0, 1000)

    const { matchedRows, activeOrder } = await findClientOrdersByPhone(session.phoneLast10)
    if (!matchedRows.length || !activeOrder) {
      return NextResponse.json({ error: "Карточка клиента не найдена" }, { status: 404 })
    }

    const activeRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
    const clientName = activeOrder.name || "Клиент"
    const contract = activeOrder.contract || "—"

    // Mode A (TRIZ Zero-Click): Client clicked Yandex or Avito review link in LK
    if (actionType === "clicked_platform" && (platform === "yandex" || platform === "avito")) {
      const currentData =
        activeRow.data && typeof activeRow.data === "object" ? { ...activeRow.data } : {}
      const currentLoyalty =
        currentData.loyalty && typeof currentData.loyalty === "object"
          ? { ...currentData.loyalty }
          : {}

      // Already verified -> nothing to do
      if (currentLoyalty[platform]?.status === "verified") {
        return NextResponse.json({ success: true, loyalty: activeOrder.loyalty })
      }

      // Anti-spam: don't re-notify admin if already clicked within last 12 hours
      const lastClickedAt = currentLoyalty[platform]?.clickedAt
        ? new Date(currentLoyalty[platform].clickedAt).getTime()
        : 0
      const twelveHoursMs = 12 * 60 * 60 * 1000
      if (lastClickedAt && Date.now() - lastClickedAt < twelveHoursMs) {
        return NextResponse.json({ success: true, loyalty: activeOrder.loyalty })
      }

      const nowIso = new Date().toISOString()
      currentLoyalty[platform] = {
        status: "pending",
        clickedAt: nowIso,
      }
      currentData.loyalty = currentLoyalty

      await supabaseAdminFetch(`clients?id=eq.${encodeURIComponent(activeRow.id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          data: currentData,
          updated_at: nowIso,
        }),
      })

      const platformLabel = platform === "yandex" ? "Яндекс.Карты" : "Авито"
      const platformLink =
        platform === "yandex"
          ? "https://yandex.ru/maps/org/otelshin/182638846687/reviews/"
          : "https://www.avito.ru/user/f5333f68f84b96684bfae47e7d8f63e3/profile?src=sharing"

      const mskTime = new Date().toLocaleTimeString("ru-RU", {
        timeZone: "Europe/Moscow",
        hour: "2-digit",
        minute: "2-digit",
      })

      const tgToken = process.env.TELEGRAM_BOT_TOKEN
      const tgChatId = process.env.TELEGRAM_CHAT_ID || "96609347"
      if (tgToken && tgChatId) {
        try {
          const esc = (s: string) =>
            s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: tgChatId,
              parse_mode: "HTML",
              disable_web_page_preview: true,
              text:
                `🕒 <b>В ${mskTime} МСК клиент перешёл оставить отзыв</b>\n\n` +
                `📍 <b>Площадка:</b> ${platformLabel}\n` +
                `👤 <b>Клиент:</b> ${esc(clientName)}\n` +
                `📞 <b>Телефон:</b> +7${session.phoneLast10}\n` +
                `📄 <b>Договор:</b> ${esc(contract)}\n\n` +
                `<i>Если пришло уведомление о новом отзыве в это время — нажмите «Засчитать»:</i>\n` +
                `<a href="${platformLink}">Открыть отзывы на ${platformLabel} ↗</a>`,
              reply_markup: {
                inline_keyboard: [
                  [
                    {
                      text: "✅ Засчитать (+100 б.)",
                      callback_data: `approve_task:${session.phoneLast10}:${platform}`,
                      style: "success",
                    },
                    {
                      text: "❌ Не оставил",
                      callback_data: `reject_task:${session.phoneLast10}:${platform}`,
                      style: "danger",
                    },
                  ],
                ],
              },
            }),
          })
        } catch {
          // ignore
        }
      }

      const refreshed = await findClientOrdersByPhone(session.phoneLast10)
      return NextResponse.json({
        success: true,
        loyalty: refreshed.activeOrder?.loyalty,
      })
    }

    // Mode B: Site review submitted for moderation
    if (text.length < 5) {
      return NextResponse.json(
        { error: "Напишите хотя бы пару слов в отзыве" },
        { status: 400 }
      )
    }

    const reviewId = `rev_${Date.now()}`
    const role = activeOrder.brandModel
      ? `Клиент (${activeOrder.brandModel})`
      : "Клиент ОТЕЛЬШИН"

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
                    text: "✅ Опубликовать (+80 б.)",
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

    const refreshed = await findClientOrdersByPhone(session.phoneLast10)
    return NextResponse.json({
      success: true,
      loyalty: refreshed.activeOrder?.loyalty,
    })
  } catch (err) {
    console.error("POST /api/my/review error:", err)
    return NextResponse.json({ error: "Ошибка при сохранении отзыва" }, { status: 500 })
  }
}
