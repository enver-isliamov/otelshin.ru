/**
 * Centralized contact information for OtelShin
 */

// Основной номер для телефонных звонков (указан в шапке сайта)
export const CALL_PHONE = "+7 (979) 066-20-89"
export const CALL_PHONE_RAW = "+79790662089"

// Номер для мессенджеров WhatsApp и Telegram (+7 978 070-36-65)
export const MESSENGER_PHONE = "+7 (978) 070-36-65"
export const MESSENGER_PHONE_RAW = "79780703665"
export const TELEGRAM_USERNAME = "EnrikeTomas"

// Мессенджер MAX (привязан к рабочему номеру в шапке +7 979 066-20-89)
export const MAX_PHONE = "+7 (979) 066-20-89"
// Персональная ссылка на профиль в MAX (при наличии прямой ссылки вида https://max.ru/u/...)
export const MAX_URL = process.env.NEXT_PUBLIC_MAX_URL || "https://max.ru"

// Реквизиты для оплаты долга через СБП
export const SBP_PHONE_DISPLAY = "+7 (978) 070-36-65"
export const SBP_PHONE_RAW = "+79780703665"
export const SBP_BANK = "Т-Банк"
export const SBP_RECIPIENT = "Ислямов Э. Я."

const DEFAULT_MESSAGE = "Здравствуйте! Хочу узнать про сезонное хранение шин в Симферополе."

/**
 * Генерирует прямую ссылку в WhatsApp с предзаполненным сообщением
 */
export function getWhatsAppUrl(message: string = DEFAULT_MESSAGE): string {
  const encoded = encodeURIComponent(message)
  return `https://wa.me/${MESSENGER_PHONE_RAW}?text=${encoded}`
}

/**
 * Генерирует прямую ссылку в Telegram с предзаполненным сообщением
 */
export function getTelegramUrl(message: string = DEFAULT_MESSAGE): string {
  const encoded = encodeURIComponent(message)
  return `https://t.me/${TELEGRAM_USERNAME}?text=${encoded}`
}

/**
 * Ссылка на мессенджер MAX
 */
export function getMaxUrl(): string {
  return MAX_URL
}

/**
 * Извлекает до 10 национальных цифр российского номера (без ведущей 7 или 8).
 */
export function extractRuPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return ""
  if ((digits.startsWith("7") || digits.startsWith("8")) && digits.length > 1) {
    return digits.slice(1, 11)
  }
  if (digits === "7" || digits === "8") {
    return ""
  }
  return digits.slice(0, 10)
}

/**
 * Форматирует ввод телефона на лету в маску +7 (___) ___-__-__ с удобным удалением через Backspace.
 */
export function formatRuPhoneInput(raw: string): string {
  const d = extractRuPhoneDigits(raw)
  if (!d) return ""
  if (d.length <= 3) return `+7 (${d}`
  if (d.length <= 6) return `+7 (${d.slice(0, 3)}) ${d.slice(3)}`
  if (d.length <= 8) return `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  return `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}`
}
