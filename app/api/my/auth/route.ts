import { NextRequest, NextResponse } from "next/server"
import {
  normalizePhoneLast10,
  mapClientRowToPublic,
  formatDateRu,
  type PublicClientCard,
  type PublicHistoryItem,
} from "@/lib/my-cabinet"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawPhone = String(body?.phone || "").trim()
    const targetLast10 = normalizePhoneLast10(rawPhone)

    if (targetLast10.length < 9) {
      return NextResponse.json(
        { error: "Введите корректный номер телефона" },
        { status: 400 }
      )
    }

    const supabaseUrl =
      process.env.SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      "https://jmhtmsptamohfcgsokwc.supabase.co"
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY

    if (!serviceKey) {
      console.error("Missing SUPABASE_SERVICE_ROLE_KEY")
      return NextResponse.json(
        { error: "Ошибка конфигурации сервера (нет ключа БД)" },
        { status: 500 }
      )
    }

    // Fetch clients matching the last 7 digits via Supabase ilike for fast server-side filter,
    // then strictly verify last 10 digits in JS to handle any formatting (+7, 8, spaces, etc.).
    const last7 = targetLast10.slice(-7)
    const queryUrl = `${supabaseUrl}/rest/v1/clients?select=id,contract,name,phone,status,is_archived,car_number,address,created_at,updated_at,data&or=(phone.ilike.*${last7}*,data->>Телефон.ilike.*${last7}*)&order=created_at.desc`

    const res = await fetch(queryUrl, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      cache: "no-store",
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error("Supabase clients fetch error:", res.status, errText)
      return NextResponse.json(
        { error: "Не удалось проверить данные в базе" },
        { status: 502 }
      )
    }

    const rows: any[] = await res.json()

    // Strict phone match by last 10 digits
    const matchedRows = rows.filter((r) => {
      const p1 = normalizePhoneLast10(r.phone || "")
      const p2 = normalizePhoneLast10(r.data?.["Телефон"] || "")
      return p1 === targetLast10 || p2 === targetLast10
    })

    if (matchedRows.length === 0) {
      return NextResponse.json({ found: false })
    }

    // Pick active (non-archived) record first, otherwise the latest record
    const activeRow =
      matchedRows.find((r) => !r.is_archived) || matchedRows[0]
    const activeOrder: PublicClientCard = mapClientRowToPublic(activeRow)

    // Other orders (archived or previous) go to history
    const otherRows = matchedRows.filter((r) => r.id !== activeRow.id)
    const historyOrders: PublicHistoryItem[] = otherRows.map((r) => {
      const card = mapClientRowToPublic(r)
      return {
        date: card.startDate || formatDateRu(r.created_at) || "—",
        service: card.brandModel
          ? `Хранение: ${card.brandModel}${card.tireSize ? ` (${card.tireSize})` : ""}`
          : "Сезонное хранение шин",
        contract: card.contract,
        brandModel: card.brandModel,
        amount: card.totalAmount,
        status: card.status || (card.isArchived ? "Завершен" : "Архив"),
      }
    })

    return NextResponse.json({
      found: true,
      activeOrder,
      historyOrders,
    })
  } catch (err) {
    console.error("Auth API error:", err)
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера" },
      { status: 500 }
    )
  }
}
