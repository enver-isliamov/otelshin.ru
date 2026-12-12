"use client"

import React, { useState, useEffect, useRef } from "react"
import {
  Truck,
  Sun,
  ShieldCheck,
  Camera,
  Bell,
  Wrench,
  FileText,
  CheckCircle2,
  Check,
  KeyRound,
  ExternalLink,
  Circle,
} from "lucide-react"
import type { PublicClientCard, PublicHistoryItem } from "@/lib/my-cabinet"
import { TelegramIcon, WhatsAppIcon, MaxIcon } from "@/components/icons"
import { MAX_URL, getWhatsAppUrl } from "@/lib/contacts"
import { reachGoal, GOAL_LK_LOGIN } from "@/lib/analytics"

interface LoginLandingProps {
  initialError?: string
  onAuthorized: (
    activeOrder: PublicClientCard | null,
    historyOrders: PublicHistoryItem[],
    isAdmin?: boolean
  ) => void
  onSubmitLead: (phone: string) => Promise<void>
}

const ROTATING_BENEFITS = [
  {
    title: "Ваша квартира — не склад",
    text: "Квадратный метр жилья стоит сотни тысяч. Хранить на нем грязную резину — экономически невыгодно. Освободите место для жизни.",
  },
  {
    title: "Один бизнес-ланч в месяц",
    text: "Вы не заметите эту сумму в расходах, но семья точно оценит отсутствие запаха резины и грязи дома.",
  },
  {
    title: "Вы покупаете свободное время",
    text: "Никаких поездок в гараж и погрузок. Приехали на переобувку и уехали за 15 минут. Ваше время стоит дороже.",
  },
  {
    title: "Всего ~23 рубля в день",
    text: "Это меньше стоимости пакета в супермаркете. Смешная плата за то, чтобы забыть о проблеме колес.",
  },
]

const formatDisplayPhone = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 10)
  if (!digits) return ""
  if (digits.length <= 3) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  if (digits.length <= 8) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`
}

export default function LoginLanding({
  initialError = "",
  onAuthorized,
  onSubmitLead,
}: LoginLandingProps) {
  const [mode, setMode] = useState<"telegram" | "code">("telegram")
  const [phone, setPhone] = useState("")
  const [accessCode, setAccessCode] = useState("")
  const [status, setStatus] = useState<
    "idle" | "submitting" | "waiting_tg" | "not_found" | "success" | "error"
  >(initialError ? "error" : "idle")
  const [error, setError] = useState(initialError)
  const [tgBotUrl, setTgBotUrl] = useState("")
  const [notFoundPhone, setNotFoundPhone] = useState("")

  const [benefitIndex, setBenefitIndex] = useState(0)
  const [isBenefitVisible, setIsBenefitVisible] = useState(true)
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsBenefitVisible(false)
      setTimeout(() => {
        setBenefitIndex((prev) => (prev + 1) % ROTATING_BENEFITS.length)
        setIsBenefitVisible(true)
      }, 300)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current)
    }
  }, [])

  const getCleanPhone = () => phone.replace(/\D/g, "").slice(0, 10)

  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current)
      pollTimerRef.current = null
    }
  }

  const handleStartTelegramAuth = async () => {
    setError("")
    setStatus("submitting")
    stopPolling()

    try {
      const res = await fetch("/api/my/tg-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      const data = await res.json()

      if (!res.ok || !data.sessionId || !data.botUrl) {
        throw new Error(data.error || "Не удалось запустить вход через Telegram")
      }

      setTgBotUrl(data.botUrl)
      setStatus("waiting_tg")
      window.open(data.botUrl, "_blank")

      // Poll every 1.5s for Telegram verification
      pollTimerRef.current = setInterval(async () => {
        try {
          const pollRes = await fetch(`/api/my/tg-session?id=${data.sessionId}`, {
            cache: "no-store",
          })
          const pollData = await pollRes.json()

          if (pollData.status === "verified" && (pollData.activeOrder || pollData.isAdmin)) {
            stopPolling()
            reachGoal(GOAL_LK_LOGIN, { method: "telegram", isAdmin: Boolean(pollData.isAdmin) })
            onAuthorized(
              pollData.activeOrder || null,
              pollData.historyOrders || [],
              Boolean(pollData.isAdmin)
            )
          } else if (pollData.status === "not_found") {
            stopPolling()
            setNotFoundPhone(pollData.phoneLast10 || "")
            setStatus("not_found")
            setError("")
          } else if (pollData.status === "mismatch") {
            stopPolling()
            setMode("code")
            setStatus("error")
            setError(
              "Номер вашего Telegram отличается от указанного. Войдите по 6-значному коду или запросите персональную ссылку в WhatsApp / MAX ниже."
            )
          } else if (pollData.status === "expired" || pollData.status === "invalid") {
            stopPolling()
            setStatus("error")
            setError("Время ожидания истекло. Попробуйте войти снова.")
          }
        } catch {
          // keep polling
        }
      }, 1500)
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Ошибка соединения")
    }
  }

  const handleCodeLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanDigits = getCleanPhone()
    const cleanCode = accessCode.replace(/\D/g, "").slice(0, 6)

    if (cleanDigits.length < 10 || cleanCode.length !== 6) {
      setStatus("error")
      setError("Введите 10-значный номер телефона и 6-значный код доступа")
      return
    }

    setError("")
    setStatus("submitting")

    try {
      const res = await fetch("/api/my/magic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: `+7${cleanDigits}`,
          code: cleanCode,
        }),
      })
      const data = await res.json()

      if (!res.ok || !data.success || !data.activeOrder) {
        setStatus("error")
        setError(data.error || "Неверный номер телефона или код доступа")
        return
      }

      reachGoal(GOAL_LK_LOGIN, { method: "code" })
      onAuthorized(data.activeOrder, data.historyOrders || [])
    } catch {
      setStatus("error")
      setError("Ошибка соединения. Попробуйте позже.")
    }
  }

  const handleLeadClick = async () => {
    const targetDigits = notFoundPhone || getCleanPhone()
    if (targetDigits.length < 10) {
      setError("Введите корректный номер телефона")
      return
    }

    setStatus("submitting")
    setError("")
    try {
      await onSubmitLead(`+7${targetDigits}`)
      setStatus("success")
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Ошибка отправки заявки")
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-[#f0f2f5]">
        <div className="w-24 h-24 bg-gradient-to-tr from-green-400 to-green-600 rounded-full flex items-center justify-center mb-8 shadow-lg shadow-green-500/30">
          <Check className="w-12 h-12 text-white stroke-[3]" />
        </div>
        <h2 className="text-3xl font-bold mb-4 text-[#1c1e21]">Заявка принята!</h2>
        <p className="text-[#606770] text-lg leading-relaxed max-w-xs">
          Ваш персональный менеджер уже получил уведомление. Мы свяжемся с вами в ближайшее время.
        </p>
      </div>
    )
  }

  const requestLinkMessage = `Здравствуйте! Пришлите, пожалуйста, персональную ссылку для входа в мой личный кабинет my.otelshin.ru${
    getCleanPhone().length === 10 ? ` (номер +7${getCleanPhone()})` : ""
  }.`

  return (
    <div className="flex flex-col h-screen bg-[#f0f2f5] overflow-hidden font-sans text-[#1c1e21]">
      {/* Scrollable Landing Content */}
      <div className="flex-1 overflow-y-auto pb-[410px] max-w-2xl w-full mx-auto">
        <div className="relative pt-12 pb-6 px-6 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-gradient-to-b from-blue-500/10 to-transparent rounded-b-[50px] pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="flex items-center space-x-3 mb-3 mt-1">
              <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-md transform rotate-12">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center transform -rotate-12">
                  <Circle className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <h1 className="text-3xl font-black tracking-tight whitespace-nowrap">
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  ОТЕЛЬ
                </span>
                <span className="text-gray-900">ШИН</span>
              </h1>
            </div>
            <p className="text-lg font-bold text-[#007bff] mb-2">
              Ваш балкон для отдыха, а не для шин.
            </p>
            <p className="text-[#606770] text-base leading-snug max-w-[300px]">
              Заберем сегодня — заменим перед сезоном.
            </p>
          </div>
        </div>

        <div className="px-5 space-y-4">
          <FeatureCard
            icon={<Truck className="w-6 h-6" />}
            title="Заберем бесплатно"
            text="Бережем вашу спину и чистоту салона. Сами приедем, погрузим и увезем тяжелые колеса. Это наш стандарт сервиса."
          />
          <FeatureCard
            icon={<Sun className="w-6 h-6" />}
            title="Продлим жизнь шин"
            text="В гараже резина сохнет и стареет. Наш склад защищает шины от внешней среды, экономя ваш бюджет на покупке новых."
          />
          <FeatureCard
            icon={<ShieldCheck className="w-6 h-6" />}
            title="Закрытая территория"
            text="Частный склад с ограниченным доступом. Посторонним вход воспрещен. Работаем прозрачно по оферте на сайте."
          />
        </div>

        <div className="mt-8 px-6">
          <h3 className="text-lg font-bold text-[#1c1e21] mb-4 text-center">Процесс прост</h3>
          <div className="flex justify-between items-start text-center relative">
            <div className="absolute top-4 left-10 right-10 h-0.5 bg-[#606770]/15" />

            <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div className="w-8 h-8 rounded-full bg-[#f0f2f5] border-2 border-[#007bff] text-[#007bff] flex items-center justify-center font-bold text-sm">
                1
              </div>
              <p className="text-xs font-medium text-[#1c1e21]">
                Приём и<br />фотоотчет
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div className="w-8 h-8 rounded-full bg-[#f0f2f5] border-2 border-[#007bff] text-[#007bff] flex items-center justify-center font-bold text-sm">
                2
              </div>
              <p className="text-xs font-medium text-[#1c1e21]">
                Маркировка<br />и склад
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div className="w-8 h-8 rounded-full bg-[#f0f2f5] border-2 border-[#007bff] text-[#007bff] flex items-center justify-center font-bold text-sm">
                3
              </div>
              <p className="text-xs font-medium text-[#1c1e21]">
                Выдача за<br />15 минут
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start justify-center gap-3 text-left bg-green-50 p-3 rounded-xl border border-green-200/70 mx-2">
            <div className="mt-0.5 text-green-600 flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#1c1e21] mb-0.5">Честная цена</p>
              <p className="text-[11px] text-[#606770] leading-tight">
                Стоимость фиксируется в день сдачи. Никаких скрытых доплат при получении.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 px-6 mb-6">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-[#1c1e21]">Ваш Личный Кабинет</h3>
            <p className="text-sm text-[#606770] mt-1">Полная прозрачность и управление в один клик</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MiniBenefit icon={<Camera className="w-5 h-5" />} label="Фотофиксация" />
            <MiniBenefit icon={<Bell className="w-5 h-5" />} label="Напоминания" />
            <MiniBenefit icon={<Wrench className="w-5 h-5" />} label="Запись на шиномонтаж" />
            <MiniBenefit icon={<FileText className="w-5 h-5" />} label="История заказов" />
          </div>
        </div>

        <div className="px-6 mb-2 text-center h-[140px] flex items-center justify-center">
          <div
            className={`bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100 shadow-sm w-full transition-all duration-300 ease-in-out ${
              isBenefitVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          >
            <p className="text-base font-bold text-[#1c1e21] mb-2">
              {ROTATING_BENEFITS[benefitIndex].title}
            </p>
            <p className="text-xs text-[#606770] leading-relaxed">
              {ROTATING_BENEFITS[benefitIndex].text}
            </p>
            <div className="flex justify-center gap-1.5 mt-3">
              {ROTATING_BENEFITS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === benefitIndex ? "w-4 bg-[#007bff]" : "w-1 bg-[#606770]/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Sheet Form */}
      <div className="fixed bottom-0 left-0 right-0 z-30">
        <div className="h-10 bg-gradient-to-b from-transparent to-[#f0f2f5]/85 pointer-events-none" />
        <div className="bg-white rounded-t-[30px] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-5 sm:p-6 pb-7 border-t border-gray-200/70">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-3.5">
              <p className="text-xs text-[#606770] font-medium">
                Личный кабинет «Отель Шин»
              </p>
              <p className="text-base font-bold text-[#1c1e21] mt-0.5">
                {status === "waiting_tg"
                  ? "Подтвердите номер в Telegram"
                  : status === "not_found"
                  ? "Номер не найден в базе"
                  : mode === "telegram"
                  ? "Вход для клиентов"
                  : "Вход по телефону и коду"}
              </p>
            </div>

            {status === "waiting_tg" ? (
              <div className="space-y-3 text-center">
                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex flex-col items-center gap-2">
                  <div className="w-7 h-7 border-3 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
                  <p className="text-xs text-[#1c1e21] font-medium leading-relaxed">
                    Нажмите <b>«📱 Подтвердить мой номер»</b> в боте и вернитесь в браузер.
                  </p>
                </div>

                <a
                  href={tgBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm py-3 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <TelegramIcon className="w-4 h-4" />
                  <span>Открыть Telegram</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    stopPolling()
                    setStatus("idle")
                  }}
                  className="w-full text-xs text-[#606770] hover:text-[#1c1e21] py-1.5 font-medium"
                >
                  Отмена
                </button>
              </div>
            ) : status === "not_found" ? (
              <div className="space-y-2.5">
                <div className="text-center text-amber-900 text-xs font-medium p-2.5 rounded-xl bg-amber-50 border border-amber-200 leading-snug">
                  Договор на номер {notFoundPhone ? <b>+7{notFoundPhone}</b> : "из Telegram"} не найден.
                </div>
                <button
                  type="button"
                  onClick={handleLeadClick}
                  className="w-full bg-green-600 text-white font-bold text-sm sm:text-base py-3.5 rounded-2xl shadow-lg shadow-green-600/25 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5 text-white stroke-[3]" />
                  <span>Оставить заявку на хранение</span>
                </button>
                <p className="text-[11px] text-center text-[#606770] leading-snug px-1">
                  Нажимая «Оставить заявку», вы соглашаетесь с{" "}
                  <a
                    href="https://www.otelshin.ru/personal-data"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#007bff] hover:underline"
                  >
                    обработкой ПДн
                  </a>
                  ,{" "}
                  <a
                    href="https://www.otelshin.ru/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#007bff] hover:underline"
                  >
                    политикой конфиденциальности
                  </a>{" "}
                  и{" "}
                  <a
                    href="https://www.otelshin.ru/dogovor"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#007bff] hover:underline"
                  >
                    публичной офертой
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode("code")
                    setStatus("idle")
                    setError("")
                    setPhone("")
                  }}
                  className="w-full bg-blue-50 hover:bg-blue-100 text-[#007bff] font-semibold text-xs sm:text-sm py-3 rounded-2xl border border-blue-200 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Договор на другой номер</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle")
                    setError("")
                  }}
                  className="w-full text-xs text-[#606770] py-1 font-medium"
                >
                  ← Назад
                </button>
              </div>
            ) : mode === "telegram" ? (
              <div className="space-y-3">
                {error && (
                  <div className="text-center text-red-600 text-xs font-medium p-2.5 rounded-xl bg-red-50 border border-red-200">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleStartTelegramAuth}
                  disabled={status === "submitting"}
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-base py-4 rounded-2xl shadow-lg shadow-sky-500/25 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <TelegramIcon className="w-5 h-5" />
                  <span>
                    {status === "submitting" ? "Подготовка..." : "Войти через Telegram"}
                  </span>
                </button>

                <div className="flex items-center justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("code")
                      setError("")
                      setStatus("idle")
                    }}
                    className="text-xs font-semibold text-[#007bff] hover:underline flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Войти по телефону и коду</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCodeLogin} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-[#606770] font-semibold text-sm">+7</span>
                    </div>
                    <input
                      type="tel"
                      value={formatDisplayPhone(phone)}
                      onChange={(e) => {
                        const val = e.target.value
                          .replace(/^(\+7|8)/, "")
                          .replace(/\D/g, "")
                          .slice(0, 10)
                        setPhone(val)
                      }}
                      placeholder="(999) 000-00-00"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#f0f2f5] border border-gray-200 focus:border-[#007bff] rounded-xl text-sm font-bold text-[#1c1e21] focus:outline-none"
                      inputMode="numeric"
                    />
                  </div>

                  <input
                    type="text"
                    value={accessCode}
                    onChange={(e) =>
                      setAccessCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Код (6 цифр)"
                    className="w-full px-3 py-2.5 bg-[#f0f2f5] border border-gray-200 focus:border-[#007bff] rounded-xl text-sm font-bold tracking-widest text-center text-[#1c1e21] focus:outline-none"
                    inputMode="numeric"
                  />
                </div>

                {error && (
                  <div className="text-center text-red-600 text-xs font-medium p-2 rounded-xl bg-red-50 border border-red-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full bg-[#007bff] text-white font-bold text-base py-3 rounded-2xl shadow-md active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {status === "submitting" ? "Проверяем..." : "Войти"}
                </button>

                {/* Запросить ссылку в WhatsApp / MAX */}
                <div className="pt-1">
                  <p className="text-[11px] text-[#606770] text-center mb-1.5">
                    Нет кода? Запросить ссылку доступа:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={getWhatsAppUrl(requestLinkMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={MAX_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <MaxIcon className="w-4 h-4" />
                      <span>MAX</span>
                    </a>
                  </div>
                </div>

                <div className="text-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("telegram")
                      setError("")
                      setStatus("idle")
                    }}
                    className="text-xs font-medium text-[#606770] hover:text-[#1c1e21]"
                  >
                    ← Войти через Telegram
                  </button>
                </div>
              </form>
            )}

            <div className="mt-3 pt-2.5 border-t border-gray-100 text-center text-[10px] text-[#8a929a] space-y-0.5">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                <a
                  href="https://www.otelshin.ru/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#606770] hover:underline"
                >
                  Политика конфиденциальности
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="https://www.otelshin.ru/personal-data"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#606770] hover:underline"
                >
                  Обработка ПДн
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="https://www.otelshin.ru/dogovor"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#606770] hover:underline"
                >
                  Публичная оферта
                </a>
              </div>
              <p>© Все права защищены. 2026</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-2xl bg-white border border-gray-200/70 shadow-sm">
      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-blue-50 text-[#007bff] flex items-center justify-center">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-[#1c1e21] text-[15px] mb-1">{title}</h3>
        <p className="text-xs text-[#606770] leading-relaxed">{text}</p>
      </div>
    </div>
  )
}

function MiniBenefit({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-gray-200/70 shadow-sm">
      <div className="text-[#007bff] mb-2">{icon}</div>
      <span className="text-[11px] font-bold text-[#1c1e21] text-center leading-tight">{label}</span>
    </div>
  )
}
