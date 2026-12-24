import crypto from "crypto"
import { NextResponse } from "next/server"
import {
  getSessionFromCookies,
  checkRateLimit,
  findClientOrdersByPhone,
  supabaseAdminFetch,
} from "@/lib/my-session"
import { SBP_BANK, SBP_PHONE_RAW } from "@/lib/contacts"

function escHtml(raw: string | null | undefined): string {
  if (!raw) return ""
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

/**
 * POST /api/my/payment
 * Фиксирует уведомление клиента об оплате полного долга через СБП
 * и отправляет администратору в Telegram кнопки подтверждения / отклонения.
 */
export async function POST() {
  try {
    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ error: "Необходимо войти в личный кабинет" }, { status: 401 })
    }

    const rate = checkRateLimit(`pay:${session.phoneLast10}`, 6, 10 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Слишком много запросов. Попробуйте снова через несколько минут." },
        { status: 429 }
      )
    }

    const { matchedRows, activeOrder } = await findClientOrdersByPhone(session.phoneLast10)
    const targetRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
    if (!targetRow || !activeOrder) {
      return NextResponse.json({ error: "Договор не найден" }, { status: 404 })
    }

    const currentData =
      targetRow.data && typeof targetRow.data === "object" ? { ...targetRow.data } : {}
    const currentDebt = Math.max(0, Math.round(Number(currentData["Долг"] || 0)))

    if (currentDebt <= 0) {
      return NextResponse.json(
        { error: "У вас нет активной задолженности к оплате." },
        { status: 400 }
      )
    }

    // Защита от повторных нажатий при уже ожидающей проверке той же суммы
    if (
      currentData.pending_payment &&
      typeof currentData.pending_payment === "object" &&
      currentData.pending_payment.status === "pending" &&
      Number(currentData.pending_payment.amount) === currentDebt
    ) {
      return NextResponse.json({
        success: true,
        alreadyPending: true,
        pendingPayment: currentData.pending_payment,
      })
    }

    const paymentId = `pay_${crypto.randomBytes(4).toString("hex")}`
    const pendingPayment = {
      id: paymentId,
      amount: currentDebt,
      status: "pending" as const,
      method: "sbp" as const,
      createdAt: new Date().toISOString(),
    }

    currentData.pending_payment = pendingPayment

    const patchRes = await supabaseAdminFetch(`clients?id=eq.${encodeURIComponent(targetRow.id)}`, {
      method: "PATCH",
      body: JSON.stringify({
        data: currentData,
        updated_at: new Date().toISOString(),
      }),
    })

    if (!patchRes.ok) {
      console.error("Failed to save pending_payment:", patchRes.status, await patchRes.text())
      return NextResponse.json(
        { error: "Не удалось зафиксировать оплату. Попробуйте позже или напишите менеджеру." },
        { status: 502 }
      )
    }

    // Отправка уведомления администратору в Telegram
    const tgToken = process.env.TELEGRAM_BOT_TOKEN
    const adminChatId = process.env.TELEGRAM_CHAT_ID || "96609347"

    if (tgToken && adminChatId) {
      try {
        const text =
          `💳 <b>Клиент сообщил об оплате долга (СБП • ${escHtml(SBP_BANK)})</b>\n\n` +
          `👤 <b>Клиент:</b> ${escHtml(activeOrder.name)}\n` +
          `📞 <b>Телефон:</b> <code>+7${session.phoneLast10}</code>` +
          (activeOrder.contract ? `\n📄 <b>Договор:</b> №${escHtml(activeOrder.contract)}` : "") +
          (activeOrder.carNumber
            ? `\n🚗 <b>Авто:</b> ${escHtml(activeOrder.carNumber.toUpperCase())}`
            : "") +
          `\n💰 <b>Сумма к проверке:</b> <b>${currentDebt} ₽</b>\n\n` +
          `Проверьте поступление на ${escHtml(SBP_BANK)} (<code>${escHtml(SBP_PHONE_RAW)}</code>) и нажмите кнопку ниже:`

        await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: adminChatId,
            text,
            parse_mode: "HTML",
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: `✅ Подтвердить (${currentDebt} ₽)`,
                    callback_data: `approve_pay:${session.phoneLast10}:${paymentId}`,
                  },
                  {
                    text: "❌ Не пришла",
                    callback_data: `reject_pay:${session.phoneLast10}:${paymentId}`,
                  },
                ],
              ],
            },
          }),
        })
      } catch (tgErr) {
        console.error("Failed to send payment alert to Telegram:", tgErr)
      }
    }

    return NextResponse.json({
      success: true,
      pendingPayment,
    })
  } catch (err) {
    console.error("POST /api/my/payment error:", err)
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 })
  }
}
