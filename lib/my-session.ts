import crypto from "crypto"
import { cookies } from "next/headers"
import type { NextResponse } from "next/server"
import {
  normalizePhoneLast10,
  mapClientRowToPublic,
  formatDateRu,
  type PublicClientCard,
  type PublicHistoryItem,
} from "./my-cabinet"

export const SESSION_COOKIE_NAME = "my_otelshin_session"
const SESSION_TTL_SEC = 30 * 24 * 60 * 60 // 30 days

function getSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    "fallback-dev-secret-change-in-prod"
  )
}

export function getSupabaseConfig() {
  const url =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://jmhtmsptamohfcgsokwc.supabase.co"
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || ""
  return { url, key }
}

export async function supabaseAdminFetch(path: string, init?: RequestInit) {
  const { url, key } = getSupabaseConfig()
  if (!key) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY")
  }
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  })
}

export function signSessionToken(phoneLast10: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC
  const payload = Buffer.from(JSON.stringify({ p: phoneLast10, exp })).toString("base64url")
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url")
  return `${payload}.${sig}`
}

export function verifySessionToken(token: string | undefined | null): { phoneLast10: string } | null {
  if (!token || !token.includes(".")) return null
  const [payload, sig] = token.split(".")
  if (!payload || !sig) return null

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url")

  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    if (!parsed?.p || !parsed?.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return { phoneLast10: String(parsed.p) }
  } catch {
    return null
  }
}

export function attachSessionCookie(res: NextResponse, phoneLast10: string) {
  const token = signSessionToken(phoneLast10)
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SEC,
  })
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
}

export async function getSessionFromCookies(): Promise<{ phoneLast10: string } | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(raw)
}

// Simple in-memory rate limiter per IP/key
const rateStore = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(
  key: string,
  maxAttempts = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const entry = rateStore.get(key)
  if (!entry || entry.resetAt <= now) {
    rateStore.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSec: 0 }
  }
  if (entry.count >= maxAttempts) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) }
  }
  entry.count += 1
  return { allowed: true, retryAfterSec: 0 }
}

export async function findClientOrdersByPhone(phoneLast10: string): Promise<{
  matchedRows: any[]
  activeOrder: PublicClientCard | null
  historyOrders: PublicHistoryItem[]
}> {
  if (!phoneLast10 || phoneLast10.length < 9) {
    return { matchedRows: [], activeOrder: null, historyOrders: [] }
  }
  const last7 = phoneLast10.slice(-7)
  const res = await supabaseAdminFetch(
    `clients?select=id,contract,name,phone,status,is_archived,car_number,address,chat_id,created_at,updated_at,data&or=(phone.ilike.*${last7}*,data->>Телефон.ilike.*${last7}*)&order=created_at.desc`
  )
  if (!res.ok) {
    throw new Error(`Supabase error ${res.status}`)
  }
  const rows: any[] = await res.json()
  const matchedRows = rows.filter((r) => {
    const p1 = normalizePhoneLast10(r.phone || "")
    const p2 = normalizePhoneLast10(r.data?.["Телефон"] || "")
    return p1 === phoneLast10 || p2 === phoneLast10
  })

  if (matchedRows.length === 0) {
    return { matchedRows: [], activeOrder: null, historyOrders: [] }
  }

  const activeRow = matchedRows.find((r) => !r.is_archived) || matchedRows[0]
  const activeOrder = mapClientRowToPublic(activeRow)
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

  return { matchedRows, activeOrder, historyOrders }
}

/**
 * Генерирует и сохраняет access_token и access_code в data JSONB клиента, если их ещё нет.
 */
export async function ensureClientAccessCredentials(row: any): Promise<{
  accessToken: string
  accessCode: string
}> {
  const currentData = row.data && typeof row.data === "object" ? { ...row.data } : {}
  let accessToken = currentData.access_token ? String(currentData.access_token) : ""
  let accessCode = currentData.access_code ? String(currentData.access_code) : ""

  let changed = false
  if (!accessToken) {
    accessToken = crypto.randomBytes(6).toString("hex") // 12 hex chars
    currentData.access_token = accessToken
    changed = true
  }
  if (!accessCode) {
    accessCode = String(Math.floor(100000 + Math.random() * 900000)) // 6 digits
    currentData.access_code = accessCode
    changed = true
  }

  if (changed && row.id) {
    await supabaseAdminFetch(`clients?id=eq.${encodeURIComponent(row.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ data: currentData }),
    })
  }

  return { accessToken, accessCode }
}
