import { type NextRequest, NextResponse } from "next/server"
import {
  supabaseAdminFetch,
  findClientOrdersByPhone,
  ensureClientAccessCredentials,
} from "@/lib/my-session"
import { normalizePhoneLast10 } from "@/lib/my-cabinet"

const ADMIN_CHAT_IDS = new Set(
  ["96609347", process.env.TELEGRAM_CHAT_ID].filter(Boolean) as string[]
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (body.message) {
      const chatId = body.message.chat.id
      const fromId = body.message.from?.id
      const text: string = body.message.text || ""
      const userName: string = body.message.from?.first_name || "друг"
      const contact = body.message.contact

      // 1. Обработка подтверждения номера телефона через кнопку "Поделиться контактом"
      if (contact) {
        const contactPhoneRaw = String(contact.phone_number || "")
        const phoneLast10 = normalizePhoneLast10(contactPhoneRaw)

        // Защита от подмены: Telegram гарантирует, что контакт принадлежит отправителю,
        // только если contact.user_id совпадает с from.id
        if (!contact.user_id || Number(contact.user_id) !== Number(fromId)) {
          await sendTelegramMessage(
            chatId,
            "❌ Пожалуйста, нажмите кнопку «📱 Подтвердить мой номер» внизу экрана — чужой контакт не подойдёт."
          )
          return NextResponse.json({ ok: true })
        }

        // Ищем активную сессию авторизации для этого chatId
        const tgKey = `tg_${chatId}`
        const sessRes = await supabaseAdminFetch(
          `bot_sessions?chat_id=eq.${encodeURIComponent(tgKey)}&select=data`
        )
        const sessRows: any[] = sessRes.ok ? await sessRes.json() : []
        const authKey: string | undefined = sessRows?.[0]?.data?.authKey

        if (!authKey) {
          await sendTelegramMessage(
            chatId,
            "⏳ Сессия входа не найдена или истекла. Вернитесь на сайт my.otelshin.ru и нажмите «Войти через Telegram» заново.",
            { remove_keyboard: true }
          )
          return NextResponse.json({ ok: true })
        }

        // Проверяем, совпадает ли телефон с тем, что клиент ввёл в браузере (если вводил)
        const authRes = await supabaseAdminFetch(
          `bot_sessions?chat_id=eq.${encodeURIComponent(authKey)}&select=data`
        )
        const authRows: any[] = authRes.ok ? await authRes.json() : []
        const expectedPhone: string = authRows?.[0]?.data?.expectedPhone || ""

        if (expectedPhone && expectedPhone !== phoneLast10) {
          // Проверяем, не привязан ли уже этот Telegram Chat ID к договору с expectedPhone
          const { matchedRows: expectedRows } = await findClientOrdersByPhone(expectedPhone)
          const isLinkedChat = expectedRows.some(
            (r) =>
              String(r.chat_id || "") === String(chatId) ||
              String(r.data?.["Chat ID"] || "") === String(chatId)
          )

          if (isLinkedChat) {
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
              "✅ Аккаунт подтверждён!\n\nВернитесь в браузер (Safari / Chrome) — личный кабинет my.otelshin.ru уже открыт.",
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
            "⚠️ Номер вашего Telegram отличается от номера, указанного на сайте.\n\nВернитесь в браузер — там можно войти по 6-значному коду или запросить персональную ссылку в WhatsApp / MAX.",
            { remove_keyboard: true }
          )
          return NextResponse.json({ ok: true })
        }

        // Ищем клиента в таблице clients по номеру телефона (или по уже привязанному chat_id)
        let { matchedRows } = await findClientOrdersByPhone(phoneLast10)
        let resolvedPhoneLast10 = phoneLast10

        if (matchedRows.length === 0) {
          const byChatRes = await supabaseAdminFetch(
            `clients?or=(chat_id.eq.${encodeURIComponent(String(chatId))},data->>Chat ID.eq.${encodeURIComponent(String(chatId))})&select=id,phone,chat_id,data`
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
            "ℹ️ По вашему номеру Telegram активный договор не найден.\n\nВернитесь в браузер на my.otelshin.ru — там вы можете:\n• оставить заявку как новый клиент в 1 клик;\n• или войти по другому номеру, если договор оформлен на него.",
            { remove_keyboard: true }
          )
          return NextResponse.json({ ok: true })
        }

        // Автоматическая привязка chat_id в базе clients (убираем ручное сопоставление!)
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

        // Помечаем браузерную сессию как подтверждённую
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

        // Чистим временную привязку tg_<chatId>
        await supabaseAdminFetch(`bot_sessions?chat_id=eq.${encodeURIComponent(tgKey)}`, {
          method: "DELETE",
        })

        await sendTelegramMessage(
          chatId,
          "✅ Номер подтверждён!\n\nВернитесь в ваш браузер (Safari / Chrome) — личный кабинет my.otelshin.ru уже открыт.",
          { remove_keyboard: true }
        )
        return NextResponse.json({ ok: true })
      }

      // 2. Обработка Deep Link: /start auth_<sessionId>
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
          `👋 Здравствуйте, ${userName}!\n\nЧтобы войти в личный кабинет «Отель Шин», нажмите кнопку **«📱 Подтвердить мой номер»** ниже.\n\nTelegram передаст ваш номер безопасно и автоматически — возвращаться в браузер можно сразу после нажатия.`,
          {
            keyboard: [[{ text: "📱 Подтвердить мой номер", request_contact: true }]],
            resize_keyboard: true,
            one_time_keyboard: true,
          }
        )
        return NextResponse.json({ ok: true })
      }

      // 3. Админ-команда: /link +7978... — выдача Magic-ссылки и 6-значного кода для клиента без Telegram
      if (text.startsWith("/link ") && ADMIN_CHAT_IDS.has(String(chatId))) {
        const phoneInput = text.replace("/link ", "").trim()
        const phoneLast10 = normalizePhoneLast10(phoneInput)
        if (phoneLast10.length < 10) {
          await sendTelegramMessage(chatId, "Использование: `/link +79781234567`")
          return NextResponse.json({ ok: true })
        }

        const { matchedRows, activeOrder } = await findClientOrdersByPhone(phoneLast10)
        if (!matchedRows.length || !activeOrder) {
          await sendTelegramMessage(chatId, `❌ Клиент с номером *${phoneLast10}* не найден в базе.`)
          return NextResponse.json({ ok: true })
        }

        const targetRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
        const { accessToken, accessCode } = await ensureClientAccessCredentials(targetRow)

        await sendTelegramMessage(
          chatId,
          `🔑 Доступ для клиента *${activeOrder.name}* (+7${phoneLast10}):\n\n` +
            `🔗 Персональная ссылка:\nhttps://my.otelshin.ru/?k=${accessToken}\n\n` +
            `🔢 Код доступа (если заходит через браузер): \`${accessCode}\``
        )
        return NextResponse.json({ ok: true })
      }

      // 4. Стандартные команды бота
      if (text === "/start") {
        await sendTelegramMessage(
          chatId,
          `👋 Привет, ${userName}!\n\nЯ бот компании OtelShin — сервиса сезонного хранения шин в Симферополе.\n\n🚗 Что я умею:\n• Быстрая авторизация в личный кабинет my.otelshin.ru\n• Приём заявок с сайта\n• Информация о тарифах\n\n🌐 Наш сайт: https://www.otelshin.ru\n🔑 Кабинет: https://my.otelshin.ru\n📞 Телефон: +7 (979) 066-20-89\n\nДля справки напишите /help`
        )
      } else if (text === "/help") {
        await sendTelegramMessage(
          chatId,
          `📋 ПОМОЩЬ - OtelShin Bot\n\n🔧 Команды:\n/start - Начать работу с ботом\n/help - Эта справка\n/tariffs - Показать тарифы\n\n📞 Связь с нами:\n• Телефон: +7 (979) 066-20-89\n• Telegram: @EnrikeTomas\n• Сайт: https://www.otelshin.ru\n• Личный кабинет: https://my.otelshin.ru\n\n🕒 Режим работы: Ежедневно 9:00-21:00`
        )
      } else if (text === "/tariffs") {
        await sendTelegramMessage(
          chatId,
          `💰 ТАРИФЫ ХРАНЕНИЯ ШИН - OtelShin\n\n🔹 R13-R16: 500₽/месяц\n🔸 R17-R19: 600₽/месяц (Популярный)\n🔹 R20+: 700₽/месяц\n   Хранение с дисками: +100₽/мес\n\n✅ Включено:\n• Бесплатный вывоз от дома/офиса\n• Личный кабинет my.otelshin.ru\n• Контроль условий 24/7\n\n🌐 Сайт: https://www.otelshin.ru`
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
      parse_mode: "Markdown",
    }
    if (replyMarkup) {
      payload.reply_markup = replyMarkup
    }

    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
  } catch (error) {
    console.error("Error sending Telegram message:", error)
  }
}
