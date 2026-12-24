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
  Info,
  CreditCard,
  Copy,
} from "lucide-react"
import type { PublicClientCard, PublicHistoryItem } from "@/lib/my-cabinet"
import { parseDateFlexible } from "@/lib/my-cabinet"
import { SBP_PHONE_DISPLAY, SBP_PHONE_RAW, SBP_BANK, SBP_RECIPIENT } from "@/lib/contacts"
import LicensePlateWidget from "./LicensePlateWidget"
import { MessengerButtonsCompact } from "@/components/messenger-buttons"
import {
  reachGoal,
  GOAL_LK_ACTION,
  GOAL_LK_REVIEW_CLICK,
  GOAL_LK_REVIEW_SUBMIT,
  GOAL_LK_REFERRAL_COPY,
  GOAL_LK_PAYMENT_NOTIFY,
} from "@/lib/analytics"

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

  // Loyalty & Review state (from server)
  const [loyalty, setLoyalty] = useState(client.loyalty)
  const [showRatingInfo, setShowRatingInfo] = useState(false)

  // SBP debt payment state
  const [pendingPayment, setPendingPayment] = useState(client.pendingPayment || null)
  const [showPayModal, setShowPayModal] = useState(false)
  const [paySubmitting, setPaySubmitting] = useState(false)
  const [payError, setPayError] = useState("")
  const [copiedField, setCopiedField] = useState<"phone" | "amount" | "comment" | null>(null)

  React.useEffect(() => {
    setPendingPayment(client.pendingPayment || null)
  }, [client.pendingPayment])

  // Site review state
  const [showSiteReview, setShowSiteReview] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState("")
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState("")
  const [copiedReviewToast, setCopiedReviewToast] = useState(false)

  React.useEffect(() => {
    setLoyalty(client.loyalty)
  }, [client.loyalty])

  const handlePlatformClick = (platform: "yandex" | "avito") => {
    reachGoal(GOAL_LK_REVIEW_CLICK, { platform })
    try {
      fetch("/api/my/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, action: "clicked_platform" }),
        keepalive: true,
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.loyalty) setLoyalty(d.loyalty)
        })
        .catch(() => {})
    } catch {
      // ignore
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
      reachGoal(GOAL_LK_REFERRAL_COPY, { method: "copy" })
      setCopiedInvite(true)
      setTimeout(() => setCopiedInvite(false), 2500)
    } catch {
      // ignore
    }
  }

  const handleInvite = async () => {
    reachGoal(GOAL_LK_REFERRAL_COPY, { method: "share" })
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
        reachGoal(GOAL_LK_REVIEW_SUBMIT, { platform: "site", rating: reviewRating })
        if (data.loyalty) setLoyalty(data.loyalty)
        setShowSiteReview(false)
        // Автоматически копируем текст отзыва в буфер, чтобы клиент мог в 1 клик вставить на Яндекс/Авито
        try {
          await navigator.clipboard.writeText(reviewText.trim())
          setCopiedReviewToast(true)
          setTimeout(() => setCopiedReviewToast(false), 6000)
        } catch {
          // ignore
        }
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
  const paymentComment = `Хранение шин${client.contract ? ` №${client.contract}` : ""} (${client.name})`

  const handleCopyValue = async (field: "phone" | "amount" | "comment", value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 2000)
    } catch {
      // ignore
    }
  }

  const handleConfirmPaid = async () => {
    setPayError("")
    setPaySubmitting(true)
    try {
      const res = await fetch("/api/my/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setPayError(data.error || "Не удалось отправить отметку об оплате")
      } else {
        setPendingPayment(data.pendingPayment || null)
        reachGoal(GOAL_LK_PAYMENT_NOTIFY, { amount: debtNum })
        setShowPayModal(false)
      }
    } catch {
      setPayError("Ошибка соединения. Попробуйте ещё раз.")
    } finally {
      setPaySubmitting(false)
    }
  }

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
              onClick={() => {
                reachGoal(GOAL_LK_ACTION, { action: "pickup" })
                setQuickAction({
                  title: "Заказать выдачу шин",
                  message: `Здравствуйте! Хочу забрать шины со склада${contractSuffix}. Подскажите, когда удобно?`,
                })
              }}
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
              onClick={() => {
                reachGoal(GOAL_LK_ACTION, { action: "tire_service" })
                setQuickAction({
                  title: "Доставка в шиномонтаж",
                  message: `Здравствуйте! Хочу заказать доставку колёс к боксу шиномонтажа${contractSuffix}.`,
                })
              }}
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
              onClick={() => {
                reachGoal(GOAL_LK_ACTION, { action: "extend" })
                setQuickAction({
                  title: "Продлить хранение",
                  message: `Здравствуйте! Хочу продлить срок хранения шин${contractSuffix}.`,
                })
              }}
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
                    {debtNum > 0 &&
                      (pendingPayment?.status === "pending" ? (
                        <div className="mt-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-[11px] font-semibold text-amber-800 leading-snug">
                          ⏳ Оплата {pendingPayment.amount} ₽ отправлена на проверку администратору
                        </div>
                      ) : (
                        <div className="pt-1">
                          {pendingPayment?.status === "rejected" && (
                            <p className="mt-1.5 text-[11px] text-red-600 leading-snug">
                              Предыдущая отметка об оплате не подтверждена. Проверьте перевод или
                              напишите в службу заботы.
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setPayError("")
                              setShowPayModal(true)
                            }}
                            className="w-full mt-2 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Оплатить долг {debtNum} ₽ через СБП</span>
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Индекс доверия (без потолка, с процентилем и штрафами за долги/просрочку) */}
            {loyalty && (
              <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl shadow-md p-4 sm:p-5 space-y-4">
                {/* Header: Tier + Info button + Points */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/30 text-amber-300 flex items-center justify-center flex-shrink-0">
                      <Star className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="font-extrabold text-sm sm:text-base text-white">
                          Индекс доверия
                        </h2>
                        <button
                          type="button"
                          onClick={() => setShowRatingInfo((v) => !v)}
                          className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                          title="Как считается Индекс доверия и что он даёт"
                          aria-label="Информация об Индексе доверия"
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            loyalty.tier === "VIP"
                              ? "bg-amber-400/25 text-amber-300 border-amber-400/40"
                              : loyalty.tier === "Надёжный"
                              ? "bg-blue-400/25 text-blue-200 border-blue-400/40"
                              : "bg-white/10 text-slate-300 border-white/20"
                          }`}
                        >
                          {loyalty.tier === "VIP" ? "👑 VIP" : loyalty.tier}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Выше, чем у <b className="text-white">{loyalty.percentileBetterThan}%</b>{" "}
                        клиентов сервиса
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-xl font-black text-amber-300 leading-none">
                      {loyalty.points}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">индекс</div>
                  </div>
                </div>

                {/* Structured Info Panel (toggled via i icon) */}
                {showRatingInfo && (
                  <div className="bg-white/10 border border-white/15 rounded-xl p-3.5 text-xs space-y-2.5 leading-relaxed">
                    <div>
                      <p className="font-bold text-amber-300 mb-1">📈 Что повышает Индекс:</p>
                      <ul className="space-y-0.5 text-slate-200">
                        <li>• Каждый сезон хранения: <b>+100 б.</b></li>
                        <li>• Доп. услуги (мойка, упаковка, вывоз): <b>+30 б.</b></li>
                        <li>• Приглашённый друг: <b>+150 б.</b></li>
                        <li>• Подтверждённый отзыв (сайт / Яндекс / Авито): <b>+80–100 б.</b></li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-bold text-red-300 mb-1">📉 Что снижает Индекс:</p>
                      <ul className="space-y-0.5 text-slate-200">
                        <li>• Текущая задолженность: <b>−50 б.</b></li>
                        <li>• Просрочка срока хранения: <b>−15 б.</b> за каждую неделю</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-bold text-emerald-300 mb-1">🎁 Преимущества:</p>
                      <ul className="space-y-0.5 text-slate-200">
                        <li>• <b>Надёжный (150+ б.):</b> приоритетный выбор времени выезда</li>
                        <li>• <b>👑 VIP (300+ б., без долга и просрочек):</b> выдача и доставка без очереди в пик переобувки</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Percentile Bar + Breakdown */}
                <div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-300 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(8, loyalty.percentileBetterThan)}%` }}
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

                  {/* Negative patterns warning if any */}
                  {(loyalty.debtPenalty > 0 || loyalty.overduePenalty > 0) && (
                    <div className="mt-2.5 bg-red-500/20 border border-red-400/30 rounded-xl px-3 py-2 text-[11px] text-red-200 leading-snug">
                      <div>
                        ⚠️ <b>Индекс снижен:</b>{" "}
                        {[
                          loyalty.debtPenalty > 0
                            ? `задолженность (−${loyalty.debtPenalty} б.)`
                            : "",
                          loyalty.overduePenalty > 0
                            ? `просрочка ${loyalty.overdueDays} дн. (−${loyalty.overduePenalty} б.)`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(", ")}
                        . Погасите задолженность или продлите хранение для восстановления статуса.
                      </div>
                      {debtNum > 0 && pendingPayment?.status !== "pending" && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayError("")
                            setShowPayModal(true)
                          }}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-white underline underline-offset-2 hover:text-amber-200"
                        >
                          Оплатить долг {debtNum} ₽ →
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Задания на повышение статуса (проверка автоматически по времени, Яндекс и Авито рядом в 2 колонки) */}
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <p className="text-[11px] font-semibold text-slate-300">
                    Задания для роста индекса (начисляются после публикации):
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Yandex Maps */}
                    {loyalty.tasks.yandex.status === "verified" ? (
                      <div className="py-2.5 px-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1 text-center">
                        <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Яндекс ✓</span>
                      </div>
                    ) : (
                      <a
                        href={YANDEX_REVIEW_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handlePlatformClick("yandex")}
                        className="py-2.5 px-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm active:scale-[0.98] transition-all"
                      >
                        <Star className="w-3.5 h-3.5 fill-current flex-shrink-0" />
                        <span>Яндекс</span>
                        <span className="text-[10px] opacity-85">+100</span>
                        <ExternalLink className="w-3 h-3 opacity-80 flex-shrink-0" />
                      </a>
                    )}

                    {/* Avito */}
                    {loyalty.tasks.avito.status === "verified" ? (
                      <div className="py-2.5 px-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1 text-center">
                        <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Авито ✓</span>
                      </div>
                    ) : (
                      <a
                        href={AVITO_REVIEW_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handlePlatformClick("avito")}
                        className="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm active:scale-[0.98] transition-all"
                      >
                        <Star className="w-3.5 h-3.5 fill-current flex-shrink-0" />
                        <span>Авито</span>
                        <span className="text-[10px] opacity-85">+100</span>
                        <ExternalLink className="w-3 h-3 opacity-80 flex-shrink-0" />
                      </a>
                    )}
                  </div>

                  {copiedReviewToast && (
                    <div className="bg-blue-500/20 border border-blue-400/30 rounded-xl p-2.5 text-[11px] text-blue-100 leading-snug">
                      ✅ Текст вашего отзыва скопирован! Можете просто нажать <b>«Вставить»</b> на
                      Яндекс.Картах или Авито, чтобы сразу получить +100 баллов.
                    </div>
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

                      <p className="text-[11px] text-gray-400 text-center leading-snug">
                        Нажимая «Отправить на модерацию», вы соглашаетесь с{" "}
                        <a
                          href="https://www.otelshin.ru/personal-data"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          обработкой персональных данных
                        </a>{" "}
                        и{" "}
                        <a
                          href="https://www.otelshin.ru/privacy"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          политикой конфиденциальности
                        </a>
                        .
                      </p>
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

            <footer className="pt-4 pb-2 text-center space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#606770]">
                <a
                  href="https://www.otelshin.ru/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1c1e21] hover:underline"
                >
                  Политика конфиденциальности
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="https://www.otelshin.ru/personal-data"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1c1e21] hover:underline"
                >
                  Обработка персональных данных
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="https://www.otelshin.ru/dogovor"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1c1e21] hover:underline"
                >
                  Публичная оферта
                </a>
              </div>
              <div className="text-[11px] text-[#8a929a] space-y-0.5">
                <p>© Все права защищены. 2026</p>
                <p>Весь контент сайта защищён авторским правом и принадлежит правообладателю.</p>
              </div>
            </footer>
          </>
        )}
      </div>

      {/* Модальное окно оплаты долга через СБП */}
      {showPayModal && debtNum > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Оплата долга через СБП"
          className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => !paySubmitting && setShowPayModal(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 pb-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-[#1c1e21]">Оплата долга через СБП</h3>
              </div>
              <button
                type="button"
                aria-label="Закрыть"
                disabled={paySubmitting}
                onClick={() => setShowPayModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200/80 rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-blue-700">
                  К оплате (полное погашение долга)
                </div>
                <div className="text-2xl font-extrabold text-[#1c1e21] tabular-nums">
                  {debtNum} ₽
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyValue("amount", String(debtNum))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 text-xs font-semibold text-blue-700 hover:bg-blue-100/50 transition-colors"
              >
                {copiedField === "amount" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Сумма</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="bg-[#f8fafc] border border-gray-200/80 rounded-xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#606770]">Номер телефона (СБП)</div>
                  <div className="font-bold text-[#1c1e21] tabular-nums">{SBP_PHONE_DISPLAY}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyValue("phone", SBP_PHONE_RAW)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0"
                >
                  {copiedField === "phone" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Копировать</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-[#f8fafc] border border-gray-200/80 rounded-xl p-3">
                <div className="text-[11px] text-[#606770]">Банк и получатель</div>
                <div className="font-bold text-[#1c1e21]">
                  {SBP_BANK} • {SBP_RECIPIENT}
                </div>
              </div>

              <div className="bg-[#f8fafc] border border-gray-200/80 rounded-xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#606770]">Комментарий к переводу</div>
                  <div className="font-semibold text-[#1c1e21] text-xs break-words">
                    {paymentComment}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyValue("comment", paymentComment)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0"
                >
                  {copiedField === "comment" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Копировать</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-[#606770] leading-relaxed bg-gray-50 rounded-xl p-3 border border-gray-100">
              1. Переведите точную сумму <b>{debtNum} ₽</b> через СБП на <b>{SBP_BANK}</b> в
              приложении вашего банка.
              <br />
              2. Нажмите кнопку ниже — администратор проверит поступление и сразу спишет долг.
            </p>

            {payError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl px-3 py-2">
                {payError}
              </div>
            )}

            <button
              type="button"
              disabled={paySubmitting}
              onClick={handleConfirmPaid}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{paySubmitting ? "Отправляем..." : `Я оплатил ${debtNum} ₽`}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
