import { type NextRequest, NextResponse } from "next/server"
import {
  supabaseAdminFetch,
  findClientOrdersByPhone,
  ensureClientAccessCredentials,
} from "@/lib/my-session"
import { normalizePhoneLast10, mapClientRowToPublic, type PublicClientCard } from "@/lib/my-cabinet"

const ADMIN_CHAT_IDS = new Set(
  ["96609347", process.env.TELEGRAM_CHAT_ID].filter(Boolean) as string[]
)

function escapeHtml(raw: string | null | undefined): string {
  if (!raw) return ""
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

/**
 * Форматирует карточку клиента ЛК в стиле Telegram HTML (с blockquote-блоками и без админских полей).
 */
function formatClientCardHtml(client: PublicClientCard): string {
  const statusEmoji = client.status.toLowerCase().includes("склад")
    ? "🟢"
    : client.status.toLowerCase().includes("ожида")
    ? "🟡"
    : "🔵"

  const debtNum = Number(client.debt) || 0
  const priceNum = Number(client.pricePerMonth) || 0
  const totalNum = Number(client.totalAmount) || 0

  const headerLines = [
    `🚗 <b>ЛИЧНЫЙ КАБИНЕТ — ОТЕЛЬШИН</b>`,
    `👤 <b>${escapeHtml(client.name)}</b>`,
  ]
  if (client.carNumber) {
    headerLines.push(`🚘 Авто: <code>${escapeHtml(client.carNumber.toUpperCase())}</code>`)
  }
  if (client.contract) {
    headerLines.push(`📄 Договор: <code>№ ${escapeHtml(client.contract)}</code>`)
  }
  headerLines.push(`${statusEmoji} Статус: <b>${escapeHtml(client.status)}</b>`)

  const tireLines: string[] = []
  if (client.brandModel || client.tireSize) {
    tireLines.push(
      `🛞 <b>Шины:</b> ${escapeHtml(client.brandModel || "Комплект")}${
        client.tireSize ? ` (<code>${escapeHtml(client.tireSize)}</code>)` : ""
      }`
    )
  }
  const specs: string[] = []
  if (client.season) specs.push(escapeHtml(client.season))
  if (client.tireCount) specs.push(`${escapeHtml(client.tireCount)} шт.`)
  if (client.hasRims) specs.push(`Диски: ${escapeHtml(client.hasRims)}`)
  if (specs.length > 0) {
    tireLines.push(`📌 ${specs.join(" • ")}`)
  }

  const storageLines: string[] = []
  if (client.startDate || client.endDate) {
    storageLines.push(
      `📅 <b>Срок:</b> ${escapeHtml(client.startDate || "—")} → ${escapeHtml(
        client.endDate || "—"
      )}${client.durationMonths ? ` (${escapeHtml(client.durationMonths)} мес.)` : ""}`
    )
  }
  if (client.warehouse || client.cell) {
    storageLines.push(
      `🏭 <b>Место:</b> ${escapeHtml(client.warehouse || "Склад")}${
        client.cell ? `, ячейка <code>${escapeHtml(client.cell)}</code>` : ""
      }`
    )
  }

  const financeParts: string[] = []
  if (priceNum > 0) financeParts.push(`${priceNum} ₽/мес`)
  if (totalNum > 0) financeParts.push(`Итого: ${totalNum} ₽`)
  financeParts.push(debtNum > 0 ? `Долг: <b>${debtNum} ₽</b>` : `✅ Оплачено`)
  const financeLine = `💳 <b>Финансы:</b> ${financeParts.join(" • ")}`

  let html = `${headerLines.join("\n")}\n\n`

  const mainBlock = [...tireLines, ...storageLines, financeLine].filter(Boolean).join("\n")
  if (mainBlock) {
    html += `<blockquote>${mainBlock}</blockquote>\n`
  }

  if (client.dotCode) {
    const dotFormatted = client.dotCode
      .split(/\r?\n/)
      .map((s) => escapeHtml(s.trim()))
      .filter(Boolean)
      .join("\n")
    if (dotFormatted) {
      html += `\n<blockquote expandable>🔍 <b>DOT-код (дата производства):</b>\n${dotFormatted}</blockquote>`
    }
  }

  return html.trim()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (body.message) {
      const chatId = body.message.chat.id
      const fromId = body.message.from?.id
      const text: string = body.message.text || ""
      const userName: string = escapeHtml(body.message.from?.first_name || "друг")
      const contact = body.message.contact

      // 1. Обработка подтверждения номера телефона через кнопку "Поделиться контактом"
      if (contact) {
        const contactPhoneRaw = String(contact.phone_number || "")
        const phoneLast10 = normalizePhoneLast10(contactPhoneRaw)

        if (!contact.user_id || Number(contact.user_id) !== Number(fromId)) {
          await sendTelegramMessage(
            chatId,
            "<blockquote>❌ Пожалуйста, нажмите кнопку <b>«📱 Подтвердить мой номер»</b> внизу экрана — чужой контакт не подойдёт.</blockquote>"
          )
          return NextResponse.json({ ok: true })
        }

        const tgKey = `tg_${chatId}`
        const sessRes = await supabaseAdminFetch(
          `bot_sessions?chat_id=eq.${encodeURIComponent(tgKey)}&select=data`
        )
        const sessRows: any[] = sessRes.ok ? await sessRes.json() : []
        const authKey: string | undefined = sessRows?.[0]?.data?.authKey

        if (!authKey) {
          await sendTelegramMessage(
            chatId,
            "<blockquote>⏳ Сессия входа не найдена или истекла. Вернитесь на сайт <a href=\"https://my.otelshin.ru\">my.otelshin.ru</a> и нажмите «Войти через Telegram» заново.</blockquote>",
            { remove_keyboard: true }
          )
          return NextResponse.json({ ok: true })
        }

        const authRes = await supabaseAdminFetch(
          `bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}&select=data`
        )
        const authRows: any[] = authRes.ok ? await authRes.json() : []
        const expectedPhone: string = authRows?.[0]?.data?.expectedPhone || ""

        if (expectedPhone && expectedPhone !== phoneLast10) {
          const { matchedRows: expectedRows } = await findClientOrdersByPhone(expectedPhone)
          const isLinkedChat = expectedRows.some(
            (r) =>
              String(r.chat_id || "") === String(chatId) ||
              String(r.data?.["Chat ID"] || "") === String(chatId)
          )

          if (isLinkedChat) {
            const activeRow = expectedRows.find((r) => !r.is_archived) || expectedRows[0]
            await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
              method: "PATCH",
              body: JSON.stringify({
                state: "verified",
                data: {
                  ...(authRows?.[0]?.data || {}),
                  phoneLast10: expectedPhone,
                  tgChatId: String(chatId),
                },
                updated_at: new Date().toISOString(),
              }),
            })
            await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(tgKey)}`, {
              method: "DELETE",
            })

            await sendTelegramMessage(
              chatId,
              `✅ <b>Аккаунт подтверждён!</b> Вернитесь в браузер — личный кабинет уже открыт.\n\n${formatClientCardHtml(
                mapClientRowToPublic(activeRow)
              )}`,
              { remove_keyboard: true }
            )
            return NextResponse.json({ ok: true })
          }

          await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
            method: "PATCH",
            body: JSON.stringify({
              state: "mismatch",
              updated_at: new Date().toISOString(),
            }),
          })
          await sendTelegramMessage(
            chatId,
            "<blockquote>⚠️ Номер вашего Telegram отличается от номера, указанного на сайте.\n\nВернитесь в браузер — там можно войти по 6-значному коду или запросить персональную ссылку в WhatsApp / MAX.</blockquote>",
            { remove_keyboard: true }
          )
          return NextResponse.json({ ok: true })
        }

        let { matchedRows } = await findClientOrdersByPhone(phoneLast10)
        let resolvedPhoneLast10 = phoneLast10

        if (matchedRows.length === 0) {
          const byChatRes = await supabaseAdminFetch(
            `clients?or=(chat_id.eq.${encodeURIComponent(String(chatId))},data->>Chat ID.eq.${encodeURIComponent(String(chatId))})&select=id,contract,name,phone,status,is_archived,car_number,address,chat_id,data`
          )
          const byChatRows: any[] = byChatRes.ok ? await byChatRes.json() : []
          if (byChatRows.length > 0) {
            matchedRows = byChatRows
            resolvedPhoneLast10 =
              normalizePhoneLast10(byChatRows[0].phone || byChatRows[0].data?.["Телефон"] || "") ||
              phoneLast10
          }
        }

        if (matchedRows.length === 0) {
          await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
            method: "PATCH",
            body: JSON.stringify({
              state: "not_found",
              data: {
                ...(authRows?.[0]?.data || {}),
                phoneLast10,
                tgChatId: String(chatId),
              },
              updated_at: new Date().toISOString(),
            }),
          })

          await sendTelegramMessage(
            chatId,
            "<blockquote>ℹ️ По вашему номеру Telegram активный договор не найден.\n\nВернитесь в браузер на <a href=\"https://my.otelshin.ru\">my.otelshin.ru</a> — там можно оставить заявку на хранение или войти по другому номеру договора.</blockquote>",
            { remove_keyboard: true }
          )
          return NextResponse.json({ ok: true })
        }

        for (const row of matchedRows) {
          if (String(row.chat_id || "") !== String(chatId)) {
            const nextData =
              row.data && typeof row.data === "object"
                ? { ...row.data, "Chat ID": String(chatId) }
                : { "Chat ID": String(chatId) }
            await supabaseAdminFetch(`clients?id=eq.${encodeURIComponent(row.id)}`, {
              method: "PATCH",
              body: JSON.stringify({
                chat_id: String(chatId),
                data: nextData,
                updated_at: new Date().toISOString(),
              }),
            })
          }
        }

        await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}`, {
          method: "PATCH",
          body: JSON.stringify({
            state: "verified",
            data: {
              ...(authRows?.[0]?.data || {}),
              phoneLast10: resolvedPhoneLast10,
              tgChatId: String(chatId),
            },
            updated_at: new Date().toISOString(),
          }),
        })

        await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(tgKey)}`, {
          method: "DELETE",
        })

        const activeRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
        await sendTelegramMessage(
          chatId,
          `✅ <b>Номер подтверждён!</b>\nВернитесь в браузер (Safari / Chrome) — личный кабинет <a href="https://my.otelshin.ru">my.otelshin.ru</a> уже открыт.\n\n${formatClientCardHtml(
            mapClientRowToPublic(activeRow)
          )}`,
          { remove_keyboard: true }
        )
        return NextResponse.json({ ok: true })
      }

      // 2. Deep Link: /start auth_<sessionId>
      if (text.startsWith("/start auth_")) {
        const authKey = text.replace("/start ", "").trim()
        const tgKey = `tg_${chatId}`

        await supabaseAdminFetch("bot_sessions", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({
            chat_id: tgKey,
            state: "awaiting_contact",
            data: { authKey },
            updated_at: new Date().toISOString(),
          }),
        })

        await sendTelegramMessage(
          chatId,
          `👋 <b>Здравствуйте, ${userName}!</b>\n\n<blockquote>🔐 <b>Вход в личный кабинет ОТЕЛЬШИН</b>\nНажмите кнопку <b>«📱 Подтвердить мой номер»</b> ниже.\n\nTelegram передаст номер безопасно — сразу после нажатия можно вернуться в браузер.</blockquote>`,
          {
            keyboard: [[{ text: "📱 Подтвердить мой номер", request_contact: true }]],
            resize_keyboard: true,
            one_time_keyboard: true,
          }
        )
        return NextResponse.json({ ok: true })
      }

      // 3. Админ-команда: /link +7978...
      if (text.startsWith("/link ") && ADMIN_CHAT_IDS.has(String(chatId))) {
        const phoneInput = text.replace("/link ", "").trim()
        const phoneLast10 = normalizePhoneLast10(phoneInput)
        if (phoneLast10.length < 10) {
          await sendTelegramMessage(chatId, "Использование: <code>/link +79781234567</code>")
          return NextResponse.json({ ok: true })
        }

        const { matchedRows, activeOrder } = await findClientOrdersByPhone(phoneLast10)
        if (!matchedRows.length || !activeOrder) {
          await sendTelegramMessage(
            chatId,
            `❌ Клиент с номером <code>${escapeHtml(phoneLast10)}</code> не найден в базе.`
          )
          return NextResponse.json({ ok: true })
        }

        const targetRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
        const { accessToken, accessCode } = await ensureClientAccessCredentials(targetRow)

        await sendTelegramMessage(
          chatId,
          `🔑 <b>Доступ для клиента ${escapeHtml(activeOrder.name)}</b> (<code>+7${phoneLast10}</code>)\n\n<blockquote>🔗 <b>Персональная ссылка:</b>\nhttps://my.otelshin.ru/?k=${accessToken}\n\n🔢 <b>Код доступа:</b> <code>${accessCode}</code></blockquote>`
        )
        return NextResponse.json({ ok: true })
      }

      // 4. Команда /cabinet или /my — показать карточку клиента прямо в боте
      if (text === "/cabinet" || text === "/my" || text === "📦 Мои шины") {
        const byChatRes = await supabaseAdminFetch(
          `clients?or=(chat_id.eq.${encodeURIComponent(String(chatId))},data->>Chat ID.eq.${encodeURIComponent(String(chatId))})&select=id,contract,name,phone,status,is_archived,car_number,address,chat_id,data&order=created_at.desc`
        )
        const byChatRows: any[] = byChatRes.ok ? await byChatRes.json() : []

        if (byChatRows.length === 0) {
          await sendTelegramMessage(
            chatId,
            `<blockquote>ℹ️ Ваш Telegram пока не привязан к договору.\n\nВойдите на сайте <a href="https://my.otelshin.ru">my.otelshin.ru</a> через Telegram — привязка произойдёт автоматически!</blockquote>`,
            {
              inline_keyboard: [[{ text: "🔑 Открыть личный кабинет", url: "https://my.otelshin.ru" }]],
            }
          )
          return NextResponse.json({ ok: true })
        }

        const activeRow = byChatRows.find((r) => !r.is_archived) || byChatRows[0]
        await sendTelegramMessage(chatId, formatClientCardHtml(mapClientRowToPublic(activeRow)), {
          inline_keyboard: [
            [{ text: "🌐 Открыть личный кабинет", url: "https://my.otelshin.ru" }],
            [{ text: "💬 Служба заботы", url: "https://t.me/EnrikeTomas" }],
          ],
        })
        return NextResponse.json({ ok: true })
      }

      // 5. Команда /start — красивое фирменное приветствие в стиле сайта
      if (text === "/start") {
        await sendTelegramMessage(
          chatId,
          `👋 <b>Привет, ${userName}!</b>\nДобро пожаловать в <b>ОТЕЛЬШИН</b> — сервис сезонного хранения шин в Симферополе.\n\n<blockquote>🚗 <b>Ваш балкон для отдыха, а не для шин</b>\n• Бесплатный вывоз от дома, офиса или шиномонтажа\n• Склад с климат-контролем по ГОСТ 24/7\n• Детейлинг-мойка и консервация резины\n• Онлайн-доступ к вашим колёсам в кабинете</blockquote>\n\n<blockquote expandable>💰 <b>Базовые тарифы хранения</b>\n• <b>R13–R16:</b> 500 ₽/мес\n• <b>R17–R19:</b> 600 ₽/мес\n• <b>R20+:</b> 700 ₽/мес\n<i>Хранение с дисками: +100 ₽/мес</i></blockquote>\n\n📞 Телефон: <code>+7 (979) 066-20-89</code>\n🕒 Ежедневно: 9:00 – 21:00`,
          {
            inline_keyboard: [
              [{ text: "🔑 Личный кабинет (my.otelshin.ru)", url: "https://my.otelshin.ru" }],
              [
                { text: "🌐 Наш сайт", url: "https://www.otelshin.ru" },
                { text: "💬 Менеджер", url: "https://t.me/EnrikeTomas" },
              ],
            ],
          }
        )
      } else if (text === "/help") {
        await sendTelegramMessage(
          chatId,
          `📋 <b>ПОМОЩЬ — ОТЕЛЬШИН</b>\n\n<blockquote>🔧 <b>Команды бота:</b>\n/start — Главное меню\n/cabinet — Карточка моих шин из ЛК\n/tariffs — Тарифы и услуги\n/help — Эта справка</blockquote>\n\n📞 <b>Контакты:</b>\n• Звонки: <code>+7 (979) 066-20-89</code>\n• Telegram: @EnrikeTomas\n• Сайт: <a href="https://www.otelshin.ru">www.otelshin.ru</a>`
        )
      } else if (text === "/tariffs") {
        await sendTelegramMessage(
          chatId,
          `💰 <b>ТАРИФЫ — ОТЕЛЬШИН</b>\n\n<blockquote>🔹 <b>R13–R16 (Стандарт):</b> 500 ₽/мес\n🔸 <b>R17–R19 (Премиум):</b> 600 ₽/мес\n🔹 <b>R20+ (Внедорожники):</b> 700 ₽/мес\n<i>Хранение с дисками: +100 ₽/мес</i></blockquote>\n\n<blockquote expandable>✨ <b>Детейлинг-уход (мойка + сушка + чернение):</b>\n• R13–R16: 600 ₽ за 4 шины\n• R17–R19: 800 ₽ за 4 шины\n• R20+: 1 000 ₽ за 4 шины</blockquote>`,
          {
            inline_keyboard: [
              [{ text: "🌐 Заказать на сайте", url: "https://www.otelshin.ru/services" }],
            ],
          }
        )
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Telegram webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function sendTelegramMessage(
  chatId: number | string,
  text: string,
  replyMarkup?: Record<string, unknown>
) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN

  if (!botToken) {
    console.error("TELEGRAM_BOT_TOKEN not configured")
    return
  }

  try {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }
    if (replyMarkup) {
      payload.reply_markup = replyMarkup
    }

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error("Telegram sendMessage failed:", res.status, errText)
    }
  } catch (error) {
    console.error("Error sending Telegram message:", error)
  }
}
