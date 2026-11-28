import { NextResponse } from "next/server"

/**
 * Устаревший открытый вход только по номеру телефона отключён по требованиям безопасности (SDD).
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Прямой вход только по номеру телефона отключён для защиты ваших данных. Используйте вход через Telegram или персональную ссылку.",
    },
    { status: 403 }
  )
}
