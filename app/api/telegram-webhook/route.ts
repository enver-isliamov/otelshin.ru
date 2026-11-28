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
 * Формирует строки таблицы для карточки клиента (без админских полей).
 */
function buildClientRows(client: PublicClientCard): Array<[string, string]> {
  const debtNum = Number(client.debt) || 0
  const priceNum = Number(client.pricePerMonth) || 0
  const totalNum = Number(client.totalAmount) || 0

  const rows: Array<[string, string]> = [
    ["Статус", client.status || "На складе"],
    ["Клиент", client.name],
  ]

  if (client.carNumber) {
    rows.push(["Авто", client.carNumber.toUpperCase()])
  }
  if (client.contract) {
    rows.push(["Договор", `№ ${client.contract}`])
  }
  if (client.brandModel || client.tireSize) {
    rows.push([
      "Шины",
      `${client.brandModel || "Комплект"}${client.tireSize ? ` (${client.tireSize})` : ""}`,
    ])
  }

  const specs: string[] = []
  if (client.season) specs.push(client.season)
  if (client.tireCount) specs.push(`${client.tireCount} шт.`)
  if (client.hasRims) specs.push(`Диски: ${client.hasRims}`)
  if (specs.length > 0) {
    rows.push(["Комплект", specs.join(" • ")])
  }

  if (client.startDate || client.endDate) {
    rows.push([
      "Срок",
      `${client.startDate || "—"} → ${client.endDate || "—"}${
        client.durationMonths ? ` (${client.durationMonths} мес.)` : ""
      }`,
    ])
  }
  if (client.warehouse || client.cell) {
    rows.push([
      "Склад",
      `${client.warehouse || "Склад"}${client.cell ? `, ячейка ${client.cell}` : ""}`,
    ])
  }

  const financeParts: string[] = []
  if (priceNum > 0) financeParts.push(`${priceNum} ₽/мес`)
  if (totalNum > 0) financeParts.push(`итого ${totalNum} ₽`)
  financeParts.push(debtNum > 0 ? `долг ${debtNum} ₽` : "оплачено")
  rows.push(["Финансы", financeParts.join(" • ")])

  if (client.dotCode) {
    const dotClean = client.dotCode
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ")
    if (dotClean) {
      rows.push(["DOT-код", dotClean])
    }
  }

  return rows
}

function buildClientFallbackHtml(client: PublicClientCard, prefixHtml = ""): string {
  const statusDot = client.status.toLowerCase().includes("склад")
    ? "🟢"
    : client.status.toLowerCase().includes("ожида")
    ? "🟡"
    : "🔵"

  const rows = buildClientRows(client)
  const body = rows
    .map(([label, val]) => `<b>${escapeHtml(label)}:</b> ${escapeHtml(val)}`)
    .join("\n")

  return `${prefixHtml}${statusDot} <b>Карточка хранения — ОТЕЛЬШИН</b>\n\n<blockquote>${body}</blockquote>`
}

function buildClientRichBlocks(client: PublicClientCard, prefixText?: string) {
  const statusDot = client.status.toLowerCase().includes("склад")
    ? "🟢"
    : client.status.toLowerCase().includes("ожида")
    ? "🟡"
    : "🔵"

  const blocks: any[] = []
  if (prefixText) {
    blocks.push({ type: "paragraph", text: prefixText })
  }
  blocks.push({
    type: "paragraph",
    text: `${statusDot} Карточка хранения — ОТЕЛЬШИН`,
  })
  blocks.push({
    type: "table",
    is_bordered: true,
    is_striped: true,
    cells: buildClientRows(client).map(([k, v]) => [{ text: k }, { text: v }]),
  })
  blocks.push({
    type: "paragraph",
    text: "Данные актуальны на текущий момент. Выдача и запись на переобувку — ежедневно с 9:00 до 21:00.",
  })
  return blocks
}

const CABINET_INLINE_MARKUP = {
  inline_keyboard: [
    [
      {
        text: "🔄 Обновить данные",
        callback_data: "refresh_cabinet",
        style: "primary",
      },
    ],
    [
      { text: "🌐 Личный кабинет", url: "https://my.otelshin.ru" },
      { text: "⭐ Оставить отзыв", callback_data: "show_reviews" },
    ],
    [
      { text: "💰 Тарифы", callback_data: "show_tariffs" },
      { text: "‹ Меню", callback_data: "show_menu" },
    ],
  ],
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // 0. Обработка нажатий на inline-кнопки (callback_query) — обновляем текущее сообщение!
    if (body.callback_query) {
      const cq = body.callback_query
      const chatId = cq.message?.chat?.id
      const messageId: number | undefined = cq.message?.message_id
      const data = String(cq.data || "")

      if (data === "refresh_cabinet") {
        await answerCallbackQuery(cq.id, "✅ Данные обновлены")
      } else {
        await answerCallbackQuery(cq.id)
      }

      if (!chatId) return NextResponse.json({ ok: true })

      if (data === "show_menu") {
        await sendStartMenu(chatId, escapeHtml(cq.from?.first_name || "друг"), messageId)
        return NextResponse.json({ ok: true })
      }

      if (data === "show_tariffs") {
        await sendTariffsMessage(chatId, messageId)
        return NextResponse.json({ ok: true })
      }

      if (data === "show_reviews") {
        await sendReviewsMessage(chatId, messageId)
        return NextResponse.json({ ok: true })
      }

      if (data === "refresh_cabinet" || data === "show_cabinet") {
        await sendCabinetCardByChatId(chatId, messageId)
        return NextResponse.json({ ok: true })
      }

      if (
        (data.startsWith("approve_review:") || data.startsWith("reject_review:")) &&
        ADMIN_CHAT_IDS.has(String(chatId))
      ) {
        const isApprove = data.startsWith("approve_review:")
        const reviewId = data.split(":")[1]
        const newStatus = isApprove ? "approved" : "rejected"

        const existingRes = await supabaseAdminFetch("settings?key=eq.site_reviews&select=value")
        const existingRows: any[] = existingRes.ok ? await existingRes.json() : []
        const list: any[] = Array.isArray(existingRows?.[0]?.value) ? existingRows[0].value : []

        const target = list.find((r) => r.id === reviewId)
        const updatedList = list.map((r) =>
          r.id === reviewId ? { ...r, status: newStatus } : r
        )

        await supabaseAdminFetch("settings", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({ key: "site_reviews", value: updatedList }),
        })

        const statusLine = isApprove
          ? "✅ <b>Опубликовано на сайте otelshin.ru!</b>"
          : "❌ <b>Отзыв отклонён.</b>"

        const origText = target
          ? `📝 <b>Отзыв от ${escapeHtml(target.name)}</b> (${target.rating}/5)\n\n<blockquote>${escapeHtml(
              target.text
            )}</blockquote>\n\n${statusLine}`
          : statusLine

        await sendOrEditMessage(
          chatId,
          [{ type: "paragraph", text: origText.replace(/<[^>]+>/g, "") }],
          origText,
          undefined,
          messageId
        )
        return NextResponse.json({ ok: true })
      }

      if (
        (data.startsWith("approve_task:") || data.startsWith("reject_task:")) &&
        ADMIN_CHAT_IDS.has(String(chatId))
      ) {
        const [, phoneLast10, platform] = data.split(":")
        const isApprove = data.startsWith("approve_task:")
        const platformLabel = platform === "yandex" ? "Яндекс.Карты" : "Авито"

        const { matchedRows, activeOrder } = await findClientOrdersByPhone(phoneLast10)
        if (matchedRows.length > 0) {
          const targetRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
          const currentData =
            targetRow.data && typeof targetRow.data === "object" ? { ...targetRow.data } : {}
          const currentLoyalty =
            currentData.loyalty && typeof currentData.loyalty === "object"
              ? { ...currentData.loyalty }
              : {}

          currentLoyalty[platform] = {
            ...(currentLoyalty[platform] || {}),
            status: isApprove ? "verified" : "rejected",
            reviewedAt: new Date().toISOString(),
          }
          currentData.loyalty = currentLoyalty

          await supabaseAdminFetch(`clients?id=eq.${encodeURIComponent(targetRow.id)}`, {
            method: "PATCH",
            body: JSON.stringify({
              data: currentData,
              updated_at: new Date().toISOString(),
            }),
          })
        }

        const msgText = isApprove
          ? `✅ <b>Отзыв на ${platformLabel} подтверждён!</b>\nКлиенту ${escapeHtml(
              activeOrder?.name || phoneLast10
            )} начислено +100 баллов рейтинга.`
          : `❌ <b>Отзыв на ${platformLabel} отклонён</b> (${escapeHtml(
              activeOrder?.name || phoneLast10
            )}).`

        await sendOrEditMessage(
          chatId,
          [{ type: "paragraph", text: msgText.replace(/<[^>]+>/g, "") }],
          msgText,
          undefined,
          messageId
        )
        return NextResponse.json({ ok: true })
      }

      return NextResponse.json({ ok: true })
    }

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
          await sendTelegramHtml(
            chatId,
            "❌ Пожалуйста, нажмите синюю кнопку <b>«📱 Подтвердить номер»</b> внизу экрана — чужой контакт не подойдёт."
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
          await sendTelegramHtml(
            chatId,
            "⏳ Сессия входа не найдена или истекла. Вернитесь на <a href=\"https://my.otelshin.ru\">my.otelshin.ru</a> и нажмите «Войти через Telegram» заново.",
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

            const card = mapClientRowToPublic(activeRow)
            await sendTelegramHtml(
              chatId,
              "✅ Вход подтверждён — можете вернуться в браузер.",
              { remove_keyboard: true }
            )
            await sendRichOrFallback(
              chatId,
              buildClientRichBlocks(card),
              buildClientFallbackHtml(card),
              CABINET_INLINE_MARKUP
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
          await sendTelegramHtml(
            chatId,
            "⚠️ Номер вашего Telegram отличается от номера, указанного на сайте.\n\nВернитесь в браузер — там можно войти по 6-значному коду или запросить ссылку в WhatsApp / MAX.",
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

          await sendTelegramHtml(
            chatId,
            "ℹ️ По вашему номеру Telegram активный договор не найден.\n\nВернитесь в браузер на <a href=\"https://my.otelshin.ru\">my.otelshin.ru</a> — там можно оставить заявку на хранение или войти по другому номеру договора.",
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
        const card = mapClientRowToPublic(activeRow)
        await sendTelegramHtml(
          chatId,
          "✅ <b>Номер подтверждён!</b> Вернитесь в браузер — личный кабинет уже открыт.",
          { remove_keyboard: true }
        )
        await sendRichOrFallback(
          chatId,
          buildClientRichBlocks(card),
          buildClientFallbackHtml(card),
          CABINET_INLINE_MARKUP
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

        await sendTelegramHtml(
          chatId,
          `🔐 <b>Вход в личный кабинет ОТЕЛЬШИН</b>\n\nНажмите синюю кнопку <b>«📱 Подтвердить номер»</b> внизу экрана — после этого можно вернуться в браузер.`,
          {
            keyboard: [
              [
                {
                  text: "📱 Подтвердить номер",
                  request_contact: true,
                  style: "primary",
                },
              ],
            ],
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
          await sendTelegramHtml(chatId, "Использование: <code>/link +79781234567</code>")
          return NextResponse.json({ ok: true })
        }

        const { matchedRows, activeOrder } = await findClientOrdersByPhone(phoneLast10)
        if (!matchedRows.length || !activeOrder) {
          await sendTelegramHtml(
            chatId,
            `❌ Клиент с номером <code>${escapeHtml(phoneLast10)}</code> не найден.`
          )
          return NextResponse.json({ ok: true })
        }

        const targetRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
        const { accessToken, accessCode } = await ensureClientAccessCredentials(targetRow)

        await sendRichOrFallback(
          chatId,
          [
            { type: "paragraph", text: `🔑 Доступ для клиента ${activeOrder.name}` },
            {
              type: "table",
              is_bordered: true,
              is_striped: true,
              cells: [
                [{ text: "Телефон" }, { text: `+7${phoneLast10}` }],
                [{ text: "Ссылка" }, { text: `https://my.otelshin.ru/?k=${accessToken}` }],
                [{ text: "Код доступа" }, { text: accessCode }],
              ],
            },
          ],
          `🔑 <b>Доступ для ${escapeHtml(activeOrder.name)}</b> (<code>+7${phoneLast10}</code>)\n\n🔗 https://my.otelshin.ru/?k=${accessToken}\n🔢 Код: <code>${accessCode}</code>`
        )
        return NextResponse.json({ ok: true })
      }

      // 3b. Админ-команда: /ref +7978... — начислить +1 рекомендацию (+150 баллов)
      if (text.startsWith("/ref ") && ADMIN_CHAT_IDS.has(String(chatId))) {
        const phoneInput = text.replace("/ref ", "").trim()
        const phoneLast10 = normalizePhoneLast10(phoneInput)
        if (phoneLast10.length < 10) {
          await sendTelegramHtml(chatId, "Использование: <code>/ref +79781234567</code>")
          return NextResponse.json({ ok: true })
        }

        const { matchedRows, activeOrder } = await findClientOrdersByPhone(phoneLast10)
        if (!matchedRows.length || !activeOrder) {
          await sendTelegramHtml(chatId, `❌ Клиент <code>${escapeHtml(phoneLast10)}</code> не найден.`)
          return NextResponse.json({ ok: true })
        }

        const targetRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
        const currentData =
          targetRow.data && typeof targetRow.data === "object" ? { ...targetRow.data } : {}
        const currentLoyalty =
          currentData.loyalty && typeof currentData.loyalty === "object"
            ? { ...currentData.loyalty }
            : {}
        const prevRefs = Number(currentLoyalty.referrals_count || 0)
        currentLoyalty.referrals_count = prevRefs + 1
        currentData.loyalty = currentLoyalty

        await supabaseAdminFetch(`clients?id=eq.${encodeURIComponent(targetRow.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            data: currentData,
            updated_at: new Date().toISOString(),
          }),
        })

        await sendTelegramHtml(
          chatId,
          `🤝 <b>Рекомендация засчитана!</b>\nКлиент: <b>${escapeHtml(
            activeOrder.name
          )}</b>\nВсего рекомендаций: <b>${prevRefs + 1}</b> (+150 баллов к рейтингу).`
        )
        return NextResponse.json({ ok: true })
      }

      // 4. Команда /cabinet или /my
      if (text === "/cabinet" || text === "/my" || text === "📦 Мои шины") {
        await sendCabinetCardByChatId(chatId)
        return NextResponse.json({ ok: true })
      }

      // 5. Команда /start
      if (text === "/start") {
        await sendStartMenu(chatId, userName)
      } else if (text === "/help") {
        await sendTelegramHtml(
          chatId,
          `📋 <b>Помощь — ОТЕЛЬШИН</b>\n\n<b>Команды:</b>\n/start — Главное меню\n/cabinet — Карточка моих шин\n/tariffs — Тарифы\n\n📞 Телефон: <code>+7 (979) 066-20-89</code>\n🕒 Ежедневно: 9:00 – 21:00`
        )
      } else if (text === "/tariffs") {
        await sendTariffsMessage(chatId)
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Telegram webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function sendStartMenu(chatId: number | string, userName: string, messageId?: number) {
  const blocks = [
    {
      type: "paragraph",
      text: `🟢 ОТЕЛЬШИН — Сезонное хранение шин в Симферополе`,
    },
    {
      type: "paragraph",
      text: `Здравствуйте, ${userName}! Заберём шины бесплатно от дома, офиса или шиномонтажа и сохраним на складе с климат-контролем.`,
    },
    {
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [{ text: "Выезд по городу" }, { text: "Бесплатно, от 30 минут" }],
        [{ text: "Хранение" }, { text: "от 500 ₽/мес (ГОСТ 24/7)" }],
        [{ text: "Телефон" }, { text: "+7 (979) 066-20-89" }],
        [{ text: "Режим работы" }, { text: "Ежедневно 09:00 – 21:00" }],
      ],
    },
  ]

  const fallbackHtml =
    `🟢 <b>ОТЕЛЬШИН — Сезонное хранение шин в Симферополе</b>\n\n` +
    `Здравствуйте, ${userName}! Заберём шины бесплатно от дома, офиса или шиномонтажа и сохраним на складе с климат-контролем.\n\n` +
    `<b>Выезд:</b> Бесплатно, от 30 мин\n` +
    `<b>Хранение:</b> от 500 ₽/мес\n` +
    `<b>Телефон:</b> <code>+7 (979) 066-20-89</code>\n` +
    `<b>Режим работы:</b> 09:00 – 21:00`

  const markup = {
    inline_keyboard: [
      [
        {
          text: "🔑 Личный кабинет",
          url: "https://my.otelshin.ru",
          style: "primary",
        },
      ],
      [
        { text: "📦 Мои шины", callback_data: "show_cabinet" },
        { text: "💰 Тарифы", callback_data: "show_tariffs" },
      ],
      [
        { text: "⭐ Оставить отзыв", callback_data: "show_reviews" },
        { text: "💬 Менеджер", url: "https://t.me/EnrikeTomas" },
      ],
      [{ text: "🌐 Перейти на сайт", url: "https://www.otelshin.ru" }],
    ],
  }

  await sendOrEditMessage(chatId, blocks, fallbackHtml, markup, messageId)
}

async function sendTariffsMessage(chatId: number | string, messageId?: number) {
  const blocks = [
    { type: "paragraph", text: "💰 Тарифы хранения и ухода — ОТЕЛЬШИН" },
    {
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [{ text: "Радиус" }, { text: "Хранение / мес" }, { text: "Детейлинг (4 шт)" }],
        [{ text: "R13–R16" }, { text: "500 ₽" }, { text: "600 ₽" }],
        [{ text: "R17–R19" }, { text: "600 ₽" }, { text: "800 ₽" }],
        [{ text: "R20+" }, { text: "700 ₽" }, { text: "1 000 ₽" }],
      ],
    },
    {
      type: "paragraph",
      text: "Хранение колёс в сборе с дисками: +100 ₽/мес. Бесплатный вывоз от подъезда, офиса или шиномонтажа.",
    },
  ]

  const fallbackHtml =
    `💰 <b>Тарифы — ОТЕЛЬШИН</b>\n\n` +
    `• <b>R13–R16:</b> 500 ₽/мес (детейлинг: 600 ₽)\n` +
    `• <b>R17–R19:</b> 600 ₽/мес (детейлинг: 800 ₽)\n` +
    `• <b>R20+:</b> 700 ₽/мес (детейлинг: 1 000 ₽)\n` +
    `<i>С дисками: +100 ₽/мес. Выезд по городу бесплатно.</i>`

  const markup = {
    inline_keyboard: [
      [
        {
          text: "🌐 Оформить заявку",
          url: "https://www.otelshin.ru/services",
          style: "primary",
        },
      ],
      [
        { text: "📦 Мои шины", callback_data: "show_cabinet" },
        { text: "‹ Меню", callback_data: "show_menu" },
      ],
    ],
  }

  await sendOrEditMessage(chatId, blocks, fallbackHtml, markup, messageId)
}

async function sendReviewsMessage(chatId: number | string, messageId?: number) {
  const blocks = [
    { type: "paragraph", text: "⭐ Бонус 100 ₽ за ваш отзыв — ОТЕЛЬШИН" },
    {
      type: "paragraph",
      text: "Оставьте честный отзыв о нашем сервисе на удобной площадке — и получите скидку 100 ₽ при продлении или на детейлинг-мойку колёс!",
    },
    {
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [{ text: "Площадка" }, { text: "Что даёт" }],
        [{ text: "Яндекс.Карты" }, { text: "Быстрая оценка 5★" }],
        [{ text: "Авито" }, { text: "Отзыв в профиле" }],
        [{ text: "Личный кабинет" }, { text: "Форма отзыва на сайте" }],
      ],
    },
  ]

  const fallbackHtml =
    `⭐ <b>Бонус 100 ₽ за ваш отзыв — ОТЕЛЬШИН</b>\n\n` +
    `Оставьте честный отзыв о нашем сервисе на удобной площадке — подарим скидку 100 ₽ при продлении или на детейлинг-мойку колёс!`

  const markup = {
    inline_keyboard: [
      [
        {
          text: "⭐ Отзыв на Яндекс.Картах",
          url: "https://yandex.ru/maps/org/otelshin/182638846687/reviews/",
          style: "primary",
        },
      ],
      [
        {
          text: "⭐ Отзыв на Авито",
          url: "https://www.avito.ru/user/f5333f68f84b96684bfae47e7d8f63e3/profile?src=sharing",
        },
        { text: "🌐 На сайте (ЛК)", url: "https://my.otelshin.ru" },
      ],
      [
        { text: "📦 Мои шины", callback_data: "show_cabinet" },
        { text: "‹ Меню", callback_data: "show_menu" },
      ],
    ],
  }

  await sendOrEditMessage(chatId, blocks, fallbackHtml, markup, messageId)
}

async function sendCabinetCardByChatId(chatId: number | string, messageId?: number) {
  const byChatRes = await supabaseAdminFetch(
    `clients?or=(chat_id.eq.${encodeURIComponent(String(chatId))},data->>Chat ID.eq.${encodeURIComponent(String(chatId))})&select=id,contract,name,phone,status,is_archived,car_number,address,chat_id,data&order=created_at.desc`
  )
  const byChatRows: any[] = byChatRes.ok ? await byChatRes.json() : []

  if (byChatRows.length === 0) {
    const blocks = [
      { type: "paragraph", text: "🔑 Личный кабинет — ОТЕЛЬШИН" },
      {
        type: "paragraph",
        text: "Ваш Telegram пока не привязан к договору. Войдите через сайт my.otelshin.ru — привязка произойдёт автоматически.",
      },
    ]
    const fallbackHtml = `ℹ️ Ваш Telegram пока не привязан к договору.\n\nВойдите на сайте <a href="https://my.otelshin.ru">my.otelshin.ru</a> через Telegram — привязка произойдёт автоматически.`
    const markup = {
      inline_keyboard: [
        [
          {
            text: "🔑 Войти в личный кабинет",
            url: "https://my.otelshin.ru",
            style: "primary",
          },
        ],
        [{ text: "‹ Меню", callback_data: "show_menu" }],
      ],
    }
    await sendOrEditMessage(chatId, blocks, fallbackHtml, markup, messageId)
    return
  }

  const activeRow = byChatRows.find((r) => !r.is_archived) || byChatRows[0]
  const card = mapClientRowToPublic(activeRow)
  await sendOrEditMessage(
    chatId,
    buildClientRichBlocks(card),
    buildClientFallbackHtml(card),
    CABINET_INLINE_MARKUP,
    messageId
  )
}

async function sendOrEditMessage(
  chatId: number | string,
  blocks: any[],
  fallbackHtml: string,
  replyMarkup?: Record<string, unknown>,
  messageId?: number
) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) return

  if (messageId) {
    // 1. Попытка обновить текущее сообщение как Rich Message
    try {
      const richEditPayload: Record<string, unknown> = {
        chat_id: chatId,
        message_id: messageId,
        rich_message: { blocks },
      }
      if (replyMarkup) richEditPayload.reply_markup = replyMarkup

      const res = await fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(richEditPayload),
      })
      if (res.ok) return
      const errText = await res.text()
      if (errText.includes("message is not modified")) return
    } catch {
      // fall through to HTML edit
    }

    // 2. Fallback на editMessageText (HTML)
    try {
      const editHtml = async (markup?: Record<string, unknown>) => {
        const p: Record<string, unknown> = {
          chat_id: chatId,
          message_id: messageId,
          text: fallbackHtml,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }
        if (markup) p.reply_markup = markup
        return fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(p),
        })
      }

      const res = await editHtml(replyMarkup)
      if (res.ok) return
      const errText = await res.text()
      if (errText.includes("message is not modified")) return

      if (replyMarkup) {
        const stripped = JSON.parse(JSON.stringify(replyMarkup))
        for (const row of stripped.inline_keyboard || []) {
          for (const btn of row) delete btn.style
        }
        const res2 = await editHtml(stripped)
        if (res2.ok) return
      }
    } catch {
      // fall through to sendRichOrFallback
    }
  }

  await sendRichOrFallback(chatId, blocks, fallbackHtml, replyMarkup)
}

async function sendRichOrFallback(
  chatId: number | string,
  blocks: any[],
  fallbackHtml: string,
  replyMarkup?: Record<string, unknown>
) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) {
    console.error("TELEGRAM_BOT_TOKEN not configured")
    return
  }

  // 1. Попытка отправить нативный Rich Message (Bot API 10.1 — таблицы и блоки)
  try {
    const richPayload: Record<string, unknown> = {
      chat_id: chatId,
      rich_message: { blocks },
    }
    if (replyMarkup) {
      richPayload.reply_markup = replyMarkup
    }

    const richRes = await fetch(`https://api.telegram.org/bot${botToken}/sendRichMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(richPayload),
    })

    if (richRes.ok) {
      return
    }
    const errText = await richRes.text()
    console.warn("sendRichMessage fallback triggered:", richRes.status, errText)
  } catch (err) {
    console.warn("sendRichMessage error, using fallback:", err)
  }

  // 2. Надёжный fallback на sendMessage HTML (если стиль кнопок или метод не принят)
  await sendTelegramHtml(chatId, fallbackHtml, replyMarkup)
}

async function sendTelegramHtml(
  chatId: number | string,
  text: string,
  replyMarkup?: Record<string, unknown>
) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) return

  const send = async (markup?: Record<string, unknown>) => {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }
    if (markup) payload.reply_markup = markup

    return fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
  }

  try {
    const res = await send(replyMarkup)
    if (!res.ok && replyMarkup) {
      // Strip custom button `style` properties if Telegram rejects them on older clients
      const stripped = JSON.parse(JSON.stringify(replyMarkup))
      for (const row of stripped.inline_keyboard || stripped.keyboard || []) {
        for (const btn of row) {
          delete btn.style
        }
      }
      await send(stripped)
    }
  } catch (error) {
    console.error("Error sending Telegram message:", error)
  }
}

async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) return
  try {
    const payload: Record<string, unknown> = { callback_query_id: callbackQueryId }
    if (text) payload.text = text
    await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
  } catch {
    // ignore
  }
}
