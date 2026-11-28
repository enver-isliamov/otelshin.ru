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

function getStatusBadge(status: string) {
  const s = (status || "").toLowerCase()
  if (s.includes("склад") || s.includes("актив")) {
    return "bg-emerald-100 text-emerald-800 border-emerald-200"
  }
  if (s.includes("ожида") || s.includes("обработ")) {
    return "bg-amber-100 text-amber-800 border-amber-200"
  }
  if (s.includes("просроч")) {
    return "bg-red-100 text-red-800 border-red-200"
  }
  if (s.includes("заверш") || s.includes("выдан") || s.includes("архив")) {
    return "bg-gray-100 text-gray-700 border-gray-200"
  }
  return "bg-blue-100 text-blue-800 border-blue-200"
}

export default function ClientDashboard({ client, history, onLogout }: ClientDashboardProps) {
  const [showHistory, setShowHistory] = useState(false)
  const [showSupport, setShowSupport] = useState(false)
  const [isInAppBrowser, setIsInAppBrowser] = useState(false)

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

  // Парсинг DOT-кодов
  const dotItems = useMemo(() => {
    if (!client.dotCode) return []
    return client.dotCode
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
  }, [client.dotCode])

  // Прогресс срока хранения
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

  const handleInvite = async () => {
    const shareUrl = "https://www.otelshin.ru"
    const text = "Рекомендую Отель Шин в Симферополе! Удобное сезонное хранение шин с бесплатным вывозом от дома."
    if (navigator.share) {
      try {
        await navigator.share({ title: "Отель Шин", text, url: shareUrl })
        return
      } catch {
        // Fallback to Telegram share
      }
    }
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`,
      "_blank"
    )
  }

  const supportMessage = `Здравствуйте! Пишу из Личного кабинета (${client.name}${
    client.contract ? `, договор №${client.contract}` : ""
  }).`

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-[#1c1e21] py-4 px-4 pb-10">
      <div className="w-full max-w-2xl mx-auto space-y-4 sm:space-y-5">
        {/* In-App Browser (WebView) Hint */}
        {isInAppBrowser && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-900 leading-snug">
            <b>Совет:</b> Вы открыли кабинет внутри мессенджера. Нажмите <b>⋮</b> или <b>🧭</b> в
            углу экрана → <b>«Открыть в браузере»</b>, чтобы Safari/Chrome запомнил ваш вход.
          </div>
        )}

        {/* Back button when in History view */}
        {showHistory && (
          <button
            onClick={() => setShowHistory(false)}
            className="flex items-center text-[#007bff] font-semibold text-sm hover:opacity-80 transition-opacity"
          >
            <ChevronLeft className="w-5 h-5 mr-0.5" />
            Назад к заказу
          </button>
        )}

        {/* Top Header: Client Name + Logout */}
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[#606770] mb-0.5">Личный кабинет</p>
            <h1 className="text-2xl font-bold text-[#1c1e21] break-words leading-tight">
              {client.name}
            </h1>
          </div>
          <button
            onClick={onLogout}
            className="flex-shrink-0 bg-white hover:bg-gray-50 active:scale-95 border border-gray-200 px-3 py-1.5 rounded-xl text-xs text-[#606770] hover:text-[#1c1e21] font-medium flex items-center gap-1.5 transition-all shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти</span>
          </button>
        </div>

        {/* Client Profile Card (Phone + Plate without flag + Address) */}
        {!showHistory && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200/70 flex flex-col gap-3">
            <div className="flex flex-wrap justify-between items-center gap-3">
              {client.phone ? (
                <a
                  href={`tel:${client.phone.startsWith("+") ? client.phone : `+${client.phone.replace(/\D/g, "")}`}`}
                  className="flex items-center gap-2.5 text-[#1c1e21] hover:text-[#007bff] transition-colors group"
                >
                  <div className="p-2 bg-blue-50 rounded-full text-[#007bff] group-hover:scale-105 transition-transform">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-base sm:text-lg leading-none">
                    {client.phone.startsWith("+") ? client.phone : `+${client.phone}`}
                  </span>
                </a>
              ) : (
                <div />
              )}

              {client.carNumber && <LicensePlateWidget value={client.carNumber} />}
            </div>

            {client.address && (
              <div className="flex items-start gap-2 pt-2.5 border-t border-gray-100 text-[#606770] text-sm">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 opacity-75" />
                <span className="leading-snug">{client.address}</span>
              </div>
            )}
          </div>
        )}

        {/* Main Content: Either History or Active Order Card */}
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
              history.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200/70 space-y-2"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-sm font-bold text-[#1c1e21]">{item.service}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${getStatusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between items-center text-xs text-[#606770] pt-1 border-t border-gray-100 gap-2">
                    <span>Дата: {item.date}</span>
                    {item.contract && <span>Договор: №{item.contract}</span>}
                    {item.amount && Number(item.amount) > 0 && (
                      <span className="font-semibold text-[#1c1e21]">{item.amount} ₽</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/70 p-4 sm:p-6 space-y-6">
            {/* Status & Contract Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#606770]">
                  Статус:
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getStatusBadge(
                    client.status
                  )}`}
                >
                  {client.status}
                </span>
              </div>
              {client.contract && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#606770]">
                  <FileText className="w-3.5 h-3.5 text-[#007bff]" />
                  <span>Договор № {client.contract}</span>
                </div>
              )}
            </div>

            {/* Section 1: Tire Details */}
            {(client.brandModel || client.tireSize || client.tireCount || client.season) && (
              <div>
                <div className="flex items-center mb-3">
                  <CircleDot className="w-4 h-4 text-[#007bff] mr-2" />
                  <h3 className="text-xs font-bold text-[#606770] uppercase tracking-wider">
                    Шины и колёса на хранении
                  </h3>
                </div>

                <div className="bg-[#f8fafc] rounded-xl p-4 border border-gray-100 space-y-3">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <div className="text-base sm:text-lg font-bold text-[#1c1e21]">
                        {client.brandModel || "Комплект шин"}
                      </div>
                      {client.tireSize && (
                        <div className="text-sm font-semibold text-[#007bff] mt-0.5">
                          {client.tireSize}
                        </div>
                      )}
                    </div>

                    {client.season && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[#1c1e21] shadow-sm">
                        {client.season.toLowerCase().includes("зим") ? (
                          <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                        ) : (
                          <Sun className="w-3.5 h-3.5 text-amber-500" />
                        )}
                        {client.season}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-200/70 text-xs">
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
                    <div className="pt-2 border-t border-gray-200/70">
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

            {/* Section 2: Dates & Progress */}
            {(client.startDate || client.endDate || client.durationMonths) && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-[#007bff] mr-2" />
                    <h3 className="text-xs font-bold text-[#606770] uppercase tracking-wider">
                      Срок хранения
                    </h3>
                  </div>
                  {timeline && (
                    <span className="text-xs font-semibold text-[#007bff]">
                      {timeline.daysLeft > 0
                        ? `Осталось ${timeline.daysLeft} дн.`
                        : "Срок хранения подошёл"}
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
                        className="h-full bg-[#007bff] rounded-full transition-all duration-500"
                        style={{ width: `${timeline.percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Section 3: Warehouse & Finance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
              {/* Warehouse */}
              {(client.warehouse || client.cell) && (
                <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-gray-100">
                  <div className="flex items-center mb-2">
                    <Warehouse className="w-4 h-4 text-[#007bff] mr-1.5" />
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

              {/* Finance */}
              <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-gray-100">
                <div className="flex items-center mb-2">
                  <Wallet className="w-4 h-4 text-[#007bff] mr-1.5" />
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
                    <span className="text-[#606770] text-xs">Баланс / Долг:</span>
                    {debtNum > 0 ? (
                      <span className="font-bold text-red-600">{debtNum} ₽</span>
                    ) : (
                      <span className="font-semibold text-emerald-600 text-xs">Оплачено</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions (History + Invite + Support) */}
        {!showHistory && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowHistory(true)}
                className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-200/70 flex flex-col items-center justify-center gap-2 active:scale-[0.97] transition-all hover:bg-gray-50"
              >
                <div className="p-2 rounded-full bg-purple-50 text-purple-600">
                  <Clock className="w-5 h-5" />
                </div>
                <span className="font-semibold text-xs text-[#1c1e21]">История</span>
              </button>

              <button
                onClick={handleInvite}
                className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-200/70 flex flex-col items-center justify-center gap-2 active:scale-[0.97] transition-all hover:bg-gray-50"
              >
                <div className="p-2 rounded-full bg-emerald-50 text-emerald-600">
                  <Share2 className="w-5 h-5" />
                </div>
                <span className="font-semibold text-xs text-[#1c1e21]">Пригласить</span>
              </button>
            </div>

            {/* Care Service */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200/70 overflow-hidden">
              <button
                onClick={() => setShowSupport((v) => !v)}
                className="w-full p-3.5 flex items-center gap-3.5 active:scale-[0.99] transition-transform hover:bg-gray-50"
              >
                <div className="p-2.5 bg-blue-50 text-[#007bff] rounded-full flex-shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div className="flex flex-col items-start text-left flex-1 min-w-0">
                  <span className="font-bold text-[#1c1e21] text-sm">Служба заботы</span>
                  <span className="text-xs text-[#606770] truncate w-full">
                    Запись на выдачу, переобувку или вопрос менеджеру
                  </span>
                </div>
                <ChevronRight
                  className={`w-5 h-5 text-gray-400 transition-transform ${
                    showSupport ? "rotate-90" : ""
                  }`}
                />
              </button>

              {showSupport && (
                <div className="px-4 pb-4 pt-2 border-t border-gray-100">
                  <p className="text-xs text-[#606770] mb-2.5 text-center">
                    Выберите удобный способ связи:
                  </p>
                  <MessengerButtonsCompact message={supportMessage} location="my_cabinet_support" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
