export interface LoyaltyTaskStatus {
  status: "idle" | "pending" | "verified" | "rejected"
  identifier?: string
}

export interface LoyaltySummary {
  points: number
  tier: "Базовый" | "Надёжный" | "VIP"
  percentileBetterThan: number
  seasonsCount: number
  addonsCount: number
  referralsCount: number
  debtPenalty: number
  overduePenalty: number
  overdueDays: number
  hasDebt: boolean
  refCode: string
  tasks: {
    yandex: LoyaltyTaskStatus
    avito: LoyaltyTaskStatus
    site: LoyaltyTaskStatus
  }
}

export interface PendingPaymentInfo {
  id: string
  amount: number
  status: "pending" | "confirmed" | "rejected"
  method: "sbp"
  createdAt: string
  reviewedAt?: string
}

export interface PaymentRecord {
  id: string
  amount: number
  method: "sbp"
  confirmedAt: string
  debtBefore: number
  debtAfter: number
}

export interface PublicClientCard {
  name: string
  phone: string
  carNumber: string
  address: string
  contract: string
  status: string
  brandModel: string
  tireSize: string
  tireCount: string
  hasRims: string
  season: string
  dotCode: string
  startDate: string
  durationMonths: string
  endDate: string
  warehouse: string
  cell: string
  pricePerMonth: string
  totalAmount: string
  debt: string
  isArchived: boolean
  loyalty?: LoyaltySummary
  pendingPayment?: PendingPaymentInfo | null
  payments?: PaymentRecord[]
}

export interface PublicHistoryItem {
  date: string
  service: string
  contract: string
  brandModel: string
  amount: string
  status: string
}

/**
 * Оставляет только последние 10 цифр телефона для надежного поиска
 * независимо от формата (+7, 8, 380, скобки, дефисы).
 */
export function normalizePhoneLast10(phone: string): string {
  if (!phone) return ""
  const digits = String(phone).replace(/\D/g, "")
  return digits.length >= 10 ? digits.slice(-10) : digits
}

/**
 * Приводит дату (ISO или DD.MM.YYYY) к виду DD.MM.YYYY
 */
export function formatDateRu(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return ""
  const trimmed = raw.trim()
  if (!trimmed) return ""

  // Already DD.MM.YYYY
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(trimmed)) {
    return trimmed
  }

  // ISO format YYYY-MM-DD...
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) {
    return `${isoMatch[3]}.${isoMatch[2]}.${isoMatch[1]}`
  }

  return trimmed
}

/**
 * Парсит дату DD.MM.YYYY или ISO в объект Date
 */
export function parseDateFlexible(raw: string | null | undefined): Date | null {
  if (!raw || typeof raw !== "string") return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  const ruMatch = trimmed.match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
  if (ruMatch) {
    const day = parseInt(ruMatch[1], 10)
    const month = parseInt(ruMatch[2], 10) - 1
    const year = parseInt(ruMatch[3], 10)
    return new Date(year, month, day)
  }

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10)
    const month = parseInt(isoMatch[2], 10) - 1
    const day = parseInt(isoMatch[3], 10)
    return new Date(year, month, day)
  }

  return null
}

/**
 * Преобразует запись из таблицы `clients` (включая jsonb `data`)
 * в безопасный объект без технических и админских полей.
 */
export function mapClientRowToPublic(row: any): PublicClientCard {
  const d = (row && typeof row.data === "object" && row.data !== null) ? row.data : {}

  const str = (val: any): string => {
    if (val === null || val === undefined) return ""
    return String(val).trim()
  }

  return {
    name: str(row.name || d["Имя клиента"]) || "Клиент Отель Шин",
    phone: str(row.phone || d["Телефон"]),
    carNumber: str(row.car_number || d["Номер Авто"]),
    address: str(row.address || d["Адрес клиента"]),
    contract: str(row.contract || d["Договор"]),
    status: str(row.status || d["Статус сделки"]) || "На складе",
    brandModel: str(d["Бренд_Модель"]),
    tireSize: str(d["Размер шин"]),
    tireCount: str(d["Кол-во шин"]),
    hasRims: str(d["Наличие дисков"]),
    season: str(d["Сезон"]),
    dotCode: str(d["DOT-код"] || d["DOT CODE"]),
    startDate: formatDateRu(str(d["Начало"])),
    durationMonths: str(d["Срок"]),
    endDate: formatDateRu(str(d["Окончание"])),
    warehouse: str(d["Склад хранения"]),
    cell: str(d["Ячейка"]),
    pricePerMonth: str(d["Цена за месяц"]),
    totalAmount: str(d["Общая сумма"]),
    debt: str(d["Долг"]),
    isArchived: Boolean(row.is_archived),
    pendingPayment:
      d.pending_payment &&
      typeof d.pending_payment === "object" &&
      d.pending_payment.id &&
      d.pending_payment.status
        ? (d.pending_payment as PendingPaymentInfo)
        : null,
    payments: Array.isArray(d.payments) ? (d.payments as PaymentRecord[]) : [],
  }
}
