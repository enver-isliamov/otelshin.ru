import { NextResponse } from "next/server"
import { supabaseAdminFetch } from "@/lib/my-session"

export async function GET() {
  try {
    const res = await supabaseAdminFetch("settings?key=eq.site_reviews&select=value")
    if (!res.ok) {
      return NextResponse.json({ reviews: [] })
    }
    const rows: any[] = await res.json()
    const list = Array.isArray(rows?.[0]?.value) ? rows[0].value : []

    const approved = list
      .filter((r: any) => r?.status === "approved")
      .map((r: any) => ({
        name: String(r.name || "Клиент ОТЕЛЬШИН"),
        text: String(r.text || ""),
        rating: Math.min(5, Math.max(1, Number(r.rating || 5))),
        role: String(r.role || "Клиент сервиса"),
        avatar: "/placeholder.svg?height=40&width=40",
        source: "site",
      }))

    return NextResponse.json({ reviews: approved })
  } catch (err) {
    console.error("GET /api/reviews error:", err)
    return NextResponse.json({ reviews: [] })
  }
}
