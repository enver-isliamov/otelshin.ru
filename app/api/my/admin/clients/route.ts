import { NextRequest, NextResponse } from "next/server"
import {
  getSessionFromCookies,
  supabaseAdminFetch,
  findClientOrdersByPhone,
} from "@/lib/my-session"
import { normalizePhoneLast10, mapClientRowToPublic } from "@/lib/my-cabinet"

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    if (!session?.isAdmin) {
      return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 })
    }

    const phoneParam = req.nextUrl.searchParams.get("phone")
    if (phoneParam) {
      const phoneLast10 = normalizePhoneLast10(phoneParam)
      const { activeOrder, historyOrders } = await findClientOrdersByPhone(phoneLast10)
      return NextResponse.json({ activeOrder, historyOrders })
    }

    const rowIdParam = req.nextUrl.searchParams.get("rowId")
    if (rowIdParam) {
      const res = await supabaseAdminFetch(
        `clients?id=eq.${encodeURIComponent(rowIdParam)}&select=id,contract,name,phone,status,is_archived,car_number,address,chat_id,created_at,updated_at,data`
      )
      const rows: any[] = res.ok ? await res.json() : []
      const row = rows[0]
      if (!row) {
        return NextResponse.json({ activeOrder: null, historyOrders: [] })
      }
      const p10 = normalizePhoneLast10(row.phone || row.data?.["Телефон"] || "")
      if (p10.length >= 9) {
        const { activeOrder, historyOrders } = await findClientOrdersByPhone(p10)
        if (activeOrder) {
          return NextResponse.json({ activeOrder, historyOrders })
        }
      }
      return NextResponse.json({
        activeOrder: mapClientRowToPublic(row),
        historyOrders: [],
      })
    }

    const res = await supabaseAdminFetch(
      "clients?select=id,contract,name,phone,status,is_archived,car_number,created_at,data&order=created_at.desc&limit=500"
    )
    if (!res.ok) {
      return NextResponse.json({ error: "Ошибка загрузки клиентов" }, { status: 502 })
    }
    const rows: any[] = await res.json()

    const map = new Map<
      string,
      {
        key: string
        rowId: string
        phoneLast10: string
        name: string
        carNumber: string
        status: string
        isArchived: boolean
        debt: number
        seasonsCount: number
      }
    >()

    for (const r of rows) {
      const p10 = normalizePhoneLast10(r.phone || r.data?.["Телефон"] || "")
      const key = p10.length >= 9 ? `p:${p10}` : `id:${r.id}`
      const name = String(r.name || r.data?.["Имя"] || "Без имени")
      const carNumber = String(r.car_number || r.data?.["Госномер"] || "").toUpperCase()
      const isArchived = Boolean(r.is_archived)
      const status = isArchived
        ? "Архив"
        : String(r.status || r.data?.["Статус сделки"] || "На складе")
      const debt = Number(r.data?.["Долг"] || 0)

      const existing = map.get(key)
      if (!existing) {
        map.set(key, {
          key,
          rowId: String(r.id),
          phoneLast10: p10,
          name,
          carNumber,
          status,
          isArchived,
          debt,
          seasonsCount: 1,
        })
      } else {
        existing.seasonsCount += 1
        if (existing.isArchived && !isArchived) {
          existing.rowId = String(r.id)
          existing.name = name
          existing.carNumber = carNumber
          existing.status = status
          existing.isArchived = false
          existing.debt = debt
        }
      }
    }

    const clients = Array.from(map.values()).sort((a, b) => {
      if (a.isArchived !== b.isArchived) return a.isArchived ? 1 : -1
      return a.name.localeCompare(b.name, "ru")
    })

    return NextResponse.json({ clients })
  } catch (err) {
    console.error("GET /api/my/admin/clients error:", err)
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 })
  }
}
