"use client"

import React, { useState, useMemo } from "react"
import {
  Phone,
  MapPin,
  LogOut,
  Clock,
  Share2,
  Headphones,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Warehouse,
  FileText,
  Snowflake,
  Sun,
  CircleDot,
  Wallet,
  Circle,
  Truck,
  Wrench,
  RefreshCw,
  Star,
  ExternalLink,
  MessageSquarePlus,
  Check,
  X,
} from "lucide-react"
import type { PublicClientCard, PublicHistoryItem } from "@/lib/my-cabinet"
import { parseDateFlexible } from "@/lib/my-cabinet"
import LicensePlateWidget from "./LicensePlateWidget"
import { MessengerButtonsCompact } from "@/components/messenger-buttons"

interface ClientDashboardProps {
  client: PublicClientCard
  history: PublicHistoryItem[]
  onLogout: () => void
}

const YANDEX_REVIEW_URL = "https://yandex.ru/maps/org/otelshin/182638846687/reviews/"
const AVITO_REVIEW_URL =
  "https://www.avito.ru/user/f5333f68f84b96684bfae47e7d8f63e3/profile?src=sharing"

function getStatusBadge(status: string) {
  const s = (status || "").toLowerCase()
  if (s.includes("склад") || s.includes("актив")) {
    return {
      classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500",
    }
  }
  if (s.includes("ожида") || s.includes("обработ")) {
    return {
      classes: "bg-amber-50 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
    }
  }
  if (s.includes("просроч")) {
    return {
      classes: "bg-red-50 text-red-700 border-red-200",
      dot: "bg-red-500",
    }
  }
  if (s.includes("заверш") || s.includes("выдан") || s.includes("архив")) {
    return {
      classes: "bg-gray-100 text-gray-700 border-gray-200",
      dot: "bg-gray-500",
    }
  }
  return {
    classes: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  }
}

export default function ClientDashboard({ client, history, onLogout }: ClientDashboardProps) {
  const [showHistory, setShowHistory] = useState(false)
  const [copiedInvite, setCopiedInvite] = useState(false)
  const [isInAppBrowser, setIsInAppBrowser] = useState(false)

  // Quick action modal
  const [quickAction, setQuickAction] = useState<{
    title: string
    message: string
  } | null>(null)

  // Loyalty & Review Verification state (from server)
  const [loyalty, setLoyalty] = useState(client.loyalty)
  const [verifyingPlatform, setVerifyingPlatform] = useState<"yandex" | "avito" | null>(null)
  const [reviewIdentifier, setReviewIdentifier] = useState("")
  const [verifySubmitting, setVerifySubmitting] = useState(false)
  const [verifyError, setVerifyError] = useState("")

  // Site review state
  const [showSiteReview, setShowSiteReview] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState("")
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState("")

  React.useEffect(() => {
    setLoyalty(client.loyalty)
  }, [client.loyalty])

  const submitPlatformVerification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verifyingPlatform) return
    if (reviewIdentifier.trim().length < 2) {
      setVerifyError("Укажите ваше имя или ник из отзыва")
      return
    }
    setVerifyError("")
    setVerifySubmitting(true)
    try {
      const res = await fetch("/api/my/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: verifyingPlatform,
          action: "marked_done",
          identifier: reviewIdentifier.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setVerifyError(data.error || "Ошибка отправки на проверку")
      } else {
        if (data.loyalty) setLoyalty(data.loyalty)
        setVerifyingPlatform(null)
        setReviewIdentifier("")
      }
    } catch {
      setVerifyError("Ошибка соединения")
    } finally {
      setVerifySubmitting(false)
    }
  }

  React.useEffect(() => {
    try {
      const ua = navigator.userAgent || ""
      if (/Telegram|Instagram|FBAN|FBAV|; wv\)/i.test(ua)) {
        setIsInAppBrowser(true)
      }
    } catch {
      // ignore
    }
  }, [])

  const dotItems = useMemo(() => {
    if (!client.dotCode) return []
    return client.dotCode
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
  }, [client.dotCode])

  const timeline = useMemo(() => {
    const start = parseDateFlexible(client.startDate)
    const end = parseDateFlexible(client.endDate)
    if (!start || !end) return null

    const totalMs = end.getTime() - start.getTime()
    if (totalMs <= 0) return null

    const now = Date.now()
    const elapsedMs = Math.max(0, Math.min(totalMs, now - start.getTime()))
    const percent = Math.round((elapsedMs / totalMs) * 100)
    const daysLeft = Math.ceil((end.getTime() - now) / (1000 * 60 * 60 * 24))

    return { percent, daysLeft }
  }, [client.startDate, client.endDate])

  const debtNum = Number(client.debt) || 0
  const priceNum = Number(client.pricePerMonth) || 0
  const totalNum = Number(client.totalAmount) || 0
  const statusStyle = getStatusBadge(client.status)

  const inviteUrl = `https://www.otelshin.ru/?ref=${loyalty?.refCode || "VIP"}`

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopiedInvite(true)
      setTimeout(() => setCopiedInvite(false), 2500)
    } catch {
      // ignore
    }
  }

  const handleInvite = async () => {
    const text =
      "Рекомендую ОТЕЛЬШИН в Симферополе! Удобное сезонное хранение шин с бесплатным вывозом от дома."
    if (navigator.share) {
      try {
        await navigator.share({ title: "ОТЕЛЬШИН", text, url: inviteUrl })
        return
      } catch {
        // Fallback
      }
    }
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`,
      "_blank"
    )
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (reviewText.trim().length < 5) {
      setReviewError("Напишите хотя бы пару слов в отзыве")
      return
    }
    setReviewError("")
    setReviewSubmitting(true)

    try {
      const res = await fetch("/api/my/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: "site", rating: reviewRating, text: reviewText }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setReviewError(data.error || "Не удалось отправить отзыв")
      } else {
        if (data.loyalty) setLoyalty(data.loyalty)
        setShowSiteReview(false)
        setReviewText("")
      }
    } catch {
      setReviewError("Ошибка соединения. Попробуйте позже.")
    } finally {
      setReviewSubmitting(false)
    }
  }

  const contractSuffix = client.contract ? ` (договор №${client.contract})` : ""
  const supportMessage = `Здравствуйте! Пишу из Личного кабинета (${client.name}${contractSuffix}).`

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-[#1c1e21] pb-10">
      {/* Branded Top App Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-gray-200/70 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <a
            href="https://www.otelshin.ru"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-sm transform rotate-12">
              <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center transform -rotate-12">
                <Circle className="w-3.5 h-3.5 text-blue-600" />
              </div>
            </div>
            <span className="text-base font-black tracking-tight">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ОТЕЛЬ
              </span>
              <span className="text-gray-900">ШИН</span>
            </span>
          </a>

          <button
            onClick={onLogout}
            className="bg-gray-50 hover:bg-gray-100 active:scale-95 border border-gray-200 px-3 py-1.5 rounded-xl text-xs text-[#606770] hover:text-[#1c1e21] font-medium flex items-center gap-1.5 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти</span>
          </button>
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 pt-4 space-y-4 sm:space-y-5">
        {/* In-App Browser Hint */}
        {isInAppBrowser && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-900 leading-snug">
            <b>Совет:</b> Вы открыли кабинет внутри мессенджера. Нажмите <b>⋮</b> или <b>🧭</b> в
            углу экрана → <b>«Открыть в браузере»</b>, чтобы Safari/Chrome запомнил вход.
          </div>
        )}

        {/* Back button when in History view */}
        {showHistory && (
          <button
            onClick={() => setShowHistory(false)}
            className="flex items-center text-blue-600 font-semibold text-sm hover:opacity-80 transition-opacity"
          >
            <ChevronLeft className="w-5 h-5 mr-0.5" />
            Назад к заказу
          </button>
        )}

        {/* Hero Client Card — оптимизировано для мобильных экранов */}
        {!showHistory && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/70 p-4 sm:p-5 space-y-3">
            {/* Строка 1: Статус и Номер договора */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.classes}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                {client.status}
              </span>
              {client.contract && (
                <span className="text-xs font-semibold text-[#606770] flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  Договор № {client.contract}
                </span>
              )}
            </div>

            {/* Строка 2: Имя клиента во всю ширину */}
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1c1e21] break-words leading-snug">
              {client.name}
            </h1>

            {/* Строка 3: Телефон и Госномер (без флага) */}
            {(client.phone || client.carNumber) && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-gray-100">
                {client.phone ? (
                  <a
                    href={`tel:${
                      client.phone.startsWith("+")
                        ? client.phone
                        : `+${client.phone.replace(/\D/g, "")}`
                    }`}
                    className="inline-flex items-center gap-2 font-bold text-sm sm:text-base text-[#1c1e21] hover:text-blue-600 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-3.5 h-3.5" />
                    </span>
                    <span>{client.phone.startsWith("+") ? client.phone : `+${client.phone}`}</span>
                  </a>
                ) : (
                  <div />
                )}

                {client.carNumber && <LicensePlateWidget value={client.carNumber} />}
              </div>
            )}

            {/* Строка 4: Адрес (если указан) */}
            {client.address && (
              <div className="flex items-start gap-2 pt-2 border-t border-gray-100 text-[#606770] text-xs sm:text-sm">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600/70" />
                <span className="leading-snug">{client.address}</span>
              </div>
            )}
          </div>
        )}

        {/* Quick Actions Strip */}
        {!showHistory && (
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() =>
                setQuickAction({
                  title: "Заказать выдачу шин",
                  message: `Здравствуйте! Хочу забрать шины со склада${contractSuffix}. Подскажите, когда удобно?`,
                })
              }
              className="bg-white hover:bg-blue-50/70 active:scale-[0.97] border border-gray-200/80 rounded-2xl p-3 flex flex-col items-center text-center gap-1.5 shadow-sm transition-all"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-[#1c1e21] leading-tight">
                Забрать шины
              </span>
            </button>

            <button
              onClick={() =>
                setQuickAction({
                  title: "Доставка в шиномонтаж",
                  message: `Здравствуйте! Хочу заказать доставку колёс к боксу шиномонтажа${contractSuffix}.`,
                })
              }
              className="bg-white hover:bg-emerald-50/70 active:scale-[0.97] border border-gray-200/80 rounded-2xl p-3 flex flex-col items-center text-center gap-1.5 shadow-sm transition-all"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Wrench className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-[#1c1e21] leading-tight">
                На переобувку
              </span>
            </button>

            <button
              onClick={() =>
                setQuickAction({
                  title: "Продлить хранение",
                  message: `Здравствуйте! Хочу продлить срок хранения шин${contractSuffix}.`,
                })
              }
              className="bg-white hover:bg-purple-50/70 active:scale-[0.97] border border-gray-200/80 rounded-2xl p-3 flex flex-col items-center text-center gap-1.5 shadow-sm transition-all"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <RefreshCw className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-[#1c1e21] leading-tight">
                Продлить срок
              </span>
            </button>
          </div>
        )}

        {/* Quick Action Modal */}
        {quickAction && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setQuickAction(null)}
          >
            <div
              className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl p-5 pb-7 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-[#1c1e21]">{quickAction.title}</h3>
                <button
                  onClick={() => setQuickAction(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#606770] leading-relaxed">
                Выберите мессенджер или позвоните — сообщение уже подготовлено с данными вашего
                договора:
              </p>
              <MessengerButtonsCompact
                message={quickAction.message}
                location="my_cabinet_quick_action"
              />
            </div>
          </div>
        )}

        {/* Main Content: Either History or Active Order */}
        {showHistory ? (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#1c1e21] px-1">История заказов</h2>
            {history.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-200/70">
                <Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-[#1c1e21]">Прошлых заказов пока нет</p>
                <p className="text-xs text-[#606770] mt-1">
                  Здесь будут отображаться все ваши завершённые сезоны хранения.
                </p>
              </div>
            ) : (
              history.map((item, idx) => {
                const st = getStatusBadge(item.status)
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200/70 space-y-2"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-sm font-bold text-[#1c1e21]">{item.service}</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${st.classes}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between items-center text-xs text-[#606770] pt-1.5 border-t border-gray-100 gap-2">
                      <span>Дата: {item.date}</span>
                      {item.contract && <span>Договор: №{item.contract}</span>}
                      {item.amount && Number(item.amount) > 0 && (
                        <span className="font-semibold text-[#1c1e21]">{item.amount} ₽</span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        ) : (
          <>
            {/* Tires & Storage Details Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200/70 p-4 sm:p-5 space-y-5">
              {/* Tire Details */}
              {(client.brandModel || client.tireSize || client.tireCount || client.season) && (
                <div>
                  <div className="flex items-center mb-2.5">
                    <CircleDot className="w-4 h-4 text-blue-600 mr-2" />
                    <h2 className="text-xs font-bold text-[#606770] uppercase tracking-wider">
                      Ваши колёса на хранении
                    </h2>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-4 border border-gray-100 space-y-3">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <div className="text-base sm:text-lg font-bold text-[#1c1e21]">
                          {client.brandModel || "Комплект шин"}
                        </div>
                        {client.tireSize && (
                          <div className="text-sm font-bold text-blue-600 mt-0.5">
                            {client.tireSize}
                          </div>
                        )}
                      </div>

                      {client.season && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[#1c1e21] shadow-xs">
                          {client.season.toLowerCase().includes("зим") ? (
                            <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                          ) : (
                            <Sun className="w-3.5 h-3.5 text-amber-500" />
                          )}
                          {client.season}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-gray-200/70 text-xs">
                      {client.tireCount && (
                        <div>
                          <span className="text-[#606770] block">Количество</span>
                          <span className="font-bold text-[#1c1e21] text-sm">
                            {client.tireCount} шт.
                          </span>
                        </div>
                      )}
                      {client.hasRims && (
                        <div>
                          <span className="text-[#606770] block">Наличие дисков</span>
                          <span className="font-bold text-[#1c1e21] text-sm">{client.hasRims}</span>
                        </div>
                      )}
                    </div>

                    {dotItems.length > 0 && (
                      <div className="pt-2.5 border-t border-gray-200/70">
                        <span className="text-[11px] text-[#606770] block mb-1.5">
                          DOT-код (неделя и год выпуска):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {dotItems.map((dot, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] font-mono font-semibold bg-white border border-gray-200 px-2 py-0.5 rounded-md text-[#1c1e21]"
                            >
                              {dot}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Storage Dates & Progress */}
              {(client.startDate || client.endDate || client.durationMonths) && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                      <h2 className="text-xs font-bold text-[#606770] uppercase tracking-wider">
                        Срок хранения
                      </h2>
                    </div>
                    {timeline && (
                      <span
                        className={`text-xs font-bold ${
                          timeline.daysLeft <= 14 ? "text-amber-600" : "text-blue-600"
                        }`}
                      >
                        {timeline.daysLeft > 0
                          ? `Осталось ${timeline.daysLeft} дн.`
                          : "Пора переобуваться"}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-[#f8fafc] p-3 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-[11px] text-[#606770] block">Начало</span>
                      <span className="text-xs sm:text-sm font-bold text-[#1c1e21]">
                        {client.startDate || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#606770] block">Срок</span>
                      <span className="text-xs sm:text-sm font-bold text-[#1c1e21]">
                        {client.durationMonths ? `${client.durationMonths} мес.` : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#606770] block">Окончание</span>
                      <span className="text-xs sm:text-sm font-bold text-[#1c1e21]">
                        {client.endDate || "—"}
                      </span>
                    </div>
                  </div>

                  {timeline && (
                    <div className="mt-2.5">
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full transition-all duration-500"
                          style={{ width: `${timeline.percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Warehouse & Finance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {(client.warehouse || client.cell) && (
                  <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-gray-100">
                    <div className="flex items-center mb-2">
                      <Warehouse className="w-4 h-4 text-blue-600 mr-1.5" />
                      <span className="text-xs font-bold text-[#606770] uppercase tracking-wider">
                        Размещение
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      {client.warehouse && (
                        <div className="flex justify-between">
                          <span className="text-[#606770] text-xs">Склад:</span>
                          <span className="font-semibold text-[#1c1e21]">{client.warehouse}</span>
                        </div>
                      )}
                      {client.cell && (
                        <div className="flex justify-between">
                          <span className="text-[#606770] text-xs">Ячейка:</span>
                          <span className="font-semibold text-[#1c1e21]">{client.cell}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-gray-100">
                  <div className="flex items-center mb-2">
                    <Wallet className="w-4 h-4 text-blue-600 mr-1.5" />
                    <span className="text-xs font-bold text-[#606770] uppercase tracking-wider">
                      Финансы
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    {priceNum > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#606770] text-xs">В месяц:</span>
                        <span className="font-semibold text-[#1c1e21]">{priceNum} ₽</span>
                      </div>
                    )}
                    {totalNum > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#606770] text-xs">Итого:</span>
                        <span className="font-semibold text-[#1c1e21]">{totalNum} ₽</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-[#606770] text-xs">Статус оплаты:</span>
                      {debtNum > 0 ? (
                        <span className="font-bold text-red-600">Долг {debtNum} ₽</span>
                      ) : (
                        <span className="font-semibold text-emerald-600 text-xs">Оплачено</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* VIP Rating & Tasks Card (Server-verified) */}
            {loyalty && (
              <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl shadow-md p-4 sm:p-5 space-y-4">
                {/* Header: Tier + Points */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/30 text-amber-300 flex items-center justify-center flex-shrink-0">
                      <Star className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-extrabold text-sm sm:text-base text-white">
                          Клубный рейтинг
                        </h2>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            loyalty.tier === "VIP"
                              ? "bg-amber-400/25 text-amber-300 border-amber-400/40"
                              : loyalty.tier === "Привилегия"
                              ? "bg-blue-400/25 text-blue-200 border-blue-400/40"
                              : "bg-white/10 text-slate-300 border-white/20"
                          }`}
                        >
                          {loyalty.tier === "VIP" ? "👑 VIP" : loyalty.tier}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {loyalty.tier === "VIP"
                          ? "У вас максимальный статус: приоритетная выдача без очереди в пик сезона."
                          : `До статуса «${loyalty.nextTier}» осталось ${loyalty.pointsToNext} баллов.`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-xl font-black text-amber-300 leading-none">
                      {loyalty.points}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">баллов</div>
                  </div>
                </div>

                {/* Progress bar to VIP (300 pts) */}
                <div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-300 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((loyalty.points / 300) * 100))}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 mt-2.5 text-center">
                    <div className="bg-white/5 rounded-lg py-1.5 px-1">
                      <div className="text-xs font-bold text-white">{loyalty.seasonsCount}</div>
                      <div className="text-[10px] text-slate-400">Сезонов</div>
                    </div>
                    <div className="bg-white/5 rounded-lg py-1.5 px-1">
                      <div className="text-xs font-bold text-white">{loyalty.addonsCount}</div>
                      <div className="text-[10px] text-slate-400">Доп. услуг</div>
                    </div>
                    <div className="bg-white/5 rounded-lg py-1.5 px-1">
                      <div className="text-xs font-bold text-white">{loyalty.referralsCount}</div>
                      <div className="text-[10px] text-slate-400">Рекомендаций</div>
                    </div>
                  </div>
                </div>

                {/* Задания на повышение статуса с проверкой */}
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <p className="text-[11px] font-semibold text-slate-300">
                    Задания для повышения статуса (с проверкой модератором):
                  </p>

                  {/* Yandex Maps */}
                  <div className="flex items-center gap-2">
                    <a
                      href={YANDEX_REVIEW_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>Яндекс.Карты</span>
                      <span className="text-[10px] opacity-85">+100 б.</span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                    {loyalty.tasks.yandex.status === "verified" ? (
                      <span className="py-2.5 px-3 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold flex items-center gap-1 flex-shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Зачтено</span>
                      </span>
                    ) : loyalty.tasks.yandex.status === "pending" ? (
                      <span className="py-2.5 px-3 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/30 text-xs font-bold flex-shrink-0">
                        ⏳ Проверка
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyingPlatform("yandex")
                          setVerifyError("")
                        }}
                        className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold active:scale-95 transition-all flex-shrink-0"
                      >
                        Я оставил(а)
                      </button>
                    )}
                  </div>

                  {/* Avito */}
                  <div className="flex items-center gap-2">
                    <a
                      href={AVITO_REVIEW_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>Авито</span>
                      <span className="text-[10px] opacity-85">+100 б.</span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                    {loyalty.tasks.avito.status === "verified" ? (
                      <span className="py-2.5 px-3 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold flex items-center gap-1 flex-shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Зачтено</span>
                      </span>
                    ) : loyalty.tasks.avito.status === "pending" ? (
                      <span className="py-2.5 px-3 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/30 text-xs font-bold flex-shrink-0">
                        ⏳ Проверка
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyingPlatform("avito")
                          setVerifyError("")
                        }}
                        className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold active:scale-95 transition-all flex-shrink-0"
                      >
                        Я оставил(а)
                      </button>
                    )}
                  </div>

                  {/* Verification Form for Yandex / Avito nickname */}
                  {verifyingPlatform && (
                    <form
                      onSubmit={submitPlatformVerification}
                      className="bg-white rounded-xl p-3.5 text-[#1c1e21] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">
                          Проверка отзыва ({verifyingPlatform === "yandex" ? "Яндекс" : "Авито"})
                        </span>
                        <button
                          type="button"
                          onClick={() => setVerifyingPlatform(null)}
                          className="text-xs text-gray-500 hover:text-gray-800"
                        >
                          Отмена
                        </button>
                      </div>
                      <input
                        type="text"
                        value={reviewIdentifier}
                        onChange={(e) => setReviewIdentifier(e.target.value)}
                        placeholder="Ваше имя или ник в отзыве (напр. Анна К.)"
                        className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 focus:border-blue-500 rounded-xl text-sm focus:outline-none"
                      />
                      {verifyError && (
                        <p className="text-xs text-red-600 font-medium">{verifyError}</p>
                      )}
                      <button
                        type="submit"
                        disabled={verifySubmitting}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
                      >
                        {verifySubmitting ? "Отправляем..." : "Отправить на проверку"}
                      </button>
                    </form>
                  )}

                  {/* On Site */}
                  {loyalty.tasks.site.status === "verified" ? (
                    <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Отзыв на сайте опубликован (+80 б.)</span>
                    </div>
                  ) : loyalty.tasks.site.status === "pending" ? (
                    <div className="w-full py-2.5 px-3 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5">
                      <span>⏳ Отзыв на сайте на модерации</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSiteReview((v) => !v)}
                      className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5 text-amber-300" />
                      <span>Написать отзыв на сайте (+80 б.)</span>
                    </button>
                  )}

                  {showSiteReview && loyalty.tasks.site.status === "idle" && (
                    <form
                      onSubmit={handleReviewSubmit}
                      className="bg-white rounded-xl p-3.5 text-[#1c1e21] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#1c1e21]">Ваша оценка:</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              className="p-0.5 transition-transform active:scale-90"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  star <= reviewRating
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-gray-300"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Поделитесь, что больше всего понравилось в сервисе..."
                        className="w-full p-2.5 bg-[#f8fafc] border border-gray-200 focus:border-blue-500 rounded-xl text-sm text-[#1c1e21] focus:outline-none resize-none"
                      />

                      {reviewError && (
                        <p className="text-xs text-red-600 font-medium">{reviewError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={reviewSubmitting}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
                      >
                        {reviewSubmitting ? "Отправляем..." : "Отправить на модерацию"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* История заказов — стильная строка-карточка */}
            <button
              onClick={() => setShowHistory(true)}
              className="w-full bg-white hover:bg-gray-50 active:scale-[0.99] rounded-2xl shadow-sm border border-gray-200/70 p-4 flex items-center gap-3.5 transition-all text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#1c1e21]">История хранения</span>
                  {history.length > 0 && (
                    <span className="text-[11px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                      {history.length}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#606770] truncate mt-0.5">
                  Архив прошлых сезонов и завершённых договоров
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </button>

            {/* Рекомендовать друзьям */}
            <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 rounded-2xl shadow-sm border border-emerald-200/80 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <Share2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm text-[#1c1e21]">
                    Рекомендовать друзьям (+150 б. за друга)
                  </h3>
                  <p className="text-xs text-[#606770] mt-0.5 leading-relaxed">
                    Поделитесь вашей персональной ссылкой (код{" "}
                    <b className="text-emerald-700">{loyalty?.refCode || "VIP"}</b>) — ваши близкие
                    получат бережный сервис с бесплатным вывозом.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleInvite}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs active:scale-[0.98] transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Поделиться</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="py-2.5 px-3 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <span>Скопировать ссылку</span>
                  )}
                </button>
              </div>
            </div>

            {/* Служба заботы — прямой доступ ко всем каналам без лишнего клика */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200/70 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm text-[#1c1e21]">Персональная служба заботы</h3>
                  <p className="text-xs text-[#606770] mt-0.5">
                    На связи ежедневно с 9:00 до 21:00 по любым вопросам
                  </p>
                </div>
              </div>
              <MessengerButtonsCompact
                message={supportMessage}
                location="my_cabinet_support"
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
