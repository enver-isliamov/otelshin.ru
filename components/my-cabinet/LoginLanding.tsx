"use client"

import React, { useState, useEffect } from "react"
import { Truck, Sun, ShieldCheck, Camera, Bell, Wrench, FileText, CheckCircle2, Check } from "lucide-react"

interface LoginLandingProps {
  onAuthorize: (phone: string) => Promise<{ found: boolean }>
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

export default function LoginLanding({ onAuthorize, onSubmitLead }: LoginLandingProps) {
  const [phone, setPhone] = useState("")
  const [status, setStatus] = useState<"idle" | "submitting" | "not_found" | "success" | "error">("idle")
  const [error, setError] = useState("")
  const [benefitIndex, setBenefitIndex] = useState(0)
  const [isBenefitVisible, setIsBenefitVisible] = useState(true)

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

  const getCleanPhone = () => phone.replace(/\D/g, "").slice(0, 10)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanDigits = getCleanPhone()
    if (cleanDigits.length < 10) {
      setError("Пожалуйста, введите полный номер телефона")
      return
    }

    const fullPhone = `+7${cleanDigits}`
    setError("")

    if (status === "not_found") {
      setStatus("submitting")
      try {
        await onSubmitLead(fullPhone)
        setStatus("success")
      } catch (err) {
        setStatus("error")
        setError(err instanceof Error ? err.message : "Ошибка связи. Попробуйте позже.")
      }
      return
    }

    setStatus("submitting")
    try {
      const result = await onAuthorize(fullPhone)
      if (!result.found) {
        setStatus("not_found")
        setError(
          "Договор с таким номером не найден в базе клиентов. Вы можете оставить заявку на хранение или проверить правильность номера."
        )
      }
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Ошибка связи при проверке номера. Попробуйте позже.")
    }
  }

  const handleResetNotFound = () => {
    setStatus("idle")
    setError("")
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-[#f0f2f5]">
        <div className="w-24 h-24 bg-gradient-to-tr from-green-400 to-green-600 rounded-full flex items-center justify-center mb-8 shadow-lg shadow-green-500/30">
          <Check className="w-12 h-12 text-white stroke-[3]" />
        </div>
        <h2 className="text-3xl font-bold mb-4 text-[#1c1e21]">Заявка принята!</h2>
        <p className="text-[#606770] text-lg leading-relaxed max-w-xs">
          Ваш персональный менеджер уже получил уведомление. Мы свяжемся с вами в ближайшее время для открытия доступа.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-[#f0f2f5] overflow-hidden font-sans text-[#1c1e21]">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-[380px] max-w-2xl w-full mx-auto">
        {/* Hero Section */}
        <div className="relative pt-12 pb-6 px-6 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-gradient-to-b from-blue-500/10 to-transparent rounded-b-[50px] pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <h1 className="text-3xl font-extrabold text-[#1c1e21] mb-2 leading-tight mt-2">
              Отель Шин
            </h1>
            <p className="text-lg font-bold text-[#007bff] mb-3">
              Ваш балкон для отдыха, а не для шин.
            </p>
            <p className="text-[#606770] text-base leading-snug max-w-[300px]">
              Заберем сегодня — заменим перед сезоном.
            </p>
          </div>
        </div>

        {/* Value Proposition Cards */}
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

        {/* How We Work Steps */}
        <div className="mt-8 px-6">
          <h3 className="text-lg font-bold text-[#1c1e21] mb-4 text-center">Процесс прост</h3>
          <div className="flex justify-between items-start text-center relative">
            <div className="absolute top-4 left-10 right-10 h-0.5 bg-[#606770]/15" />

            <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div className="w-8 h-8 rounded-full bg-[#f0f2f5] border-2 border-[#007bff] text-[#007bff] flex items-center justify-center font-bold text-sm">
                1
              </div>
              <p className="text-xs font-medium text-[#1c1e21]">
                Приём и
                <br />
                фотоотчет
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div className="w-8 h-8 rounded-full bg-[#f0f2f5] border-2 border-[#007bff] text-[#007bff] flex items-center justify-center font-bold text-sm">
                2
              </div>
              <p className="text-xs font-medium text-[#1c1e21]">
                Маркировка
                <br />
                и склад
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div className="w-8 h-8 rounded-full bg-[#f0f2f5] border-2 border-[#007bff] text-[#007bff] flex items-center justify-center font-bold text-sm">
                3
              </div>
              <p className="text-xs font-medium text-[#1c1e21]">
                Выдача за
                <br />
                15 минут
              </p>
            </div>
          </div>

          {/* Value Add */}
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

        {/* Inside the App */}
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

        {/* Value Statement Carousel */}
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
        <div className="h-10 bg-gradient-to-b from-transparent to-[#f0f2f5]/80 pointer-events-none" />
        <div className="bg-white rounded-t-[30px] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 pb-8 border-t border-gray-200/70">
          <div className="max-w-md mx-auto">
            <div className="text-center px-1">
              <p className="text-[11px] text-[#606770] font-medium leading-tight">
                {status === "not_found"
                  ? "Хотите стать клиентом сервиса «Отель Шин»?"
                  : "Личный кабинет клиента «Отель Шин»"}
              </p>
            </div>
            <div className="text-center mb-3">
              <p className="text-sm font-semibold text-[#1c1e21]">
                {status === "not_found"
                  ? "Оставить заявку на сезонное хранение"
                  : "Введите номер телефона для входа"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-[#606770] group-focus-within:text-[#007bff] transition-colors font-semibold text-base">
                    +7
                  </span>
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
                    if (status === "not_found" || status === "error") {
                      setStatus("idle")
                      setError("")
                    }
                  }}
                  placeholder="(999) 000-00-00"
                  className={`w-full pl-12 pr-4 py-3.5 bg-[#f0f2f5] border-2 rounded-2xl text-xl font-bold tracking-wide text-[#1c1e21] placeholder-[#606770]/40 focus:outline-none transition-all ${
                    error
                      ? "border-red-500/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                      : "border-transparent focus:border-[#007bff] focus:ring-4 focus:ring-[#007bff]/10"
                  }`}
                  inputMode="numeric"
                />
              </div>

              {error && (
                <div className="text-center text-red-600 text-xs sm:text-sm font-medium p-2.5 rounded-xl bg-red-50 border border-red-200">
                  {error}
                </div>
              )}

              {status === "not_found" ? (
                <div className="space-y-2">
                  <button
                    type="submit"
                    className="w-full bg-green-600 text-white font-bold text-base py-3.5 rounded-2xl shadow-lg shadow-green-600/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <Check className="w-5 h-5 text-white stroke-[3]" />
                    <span>Оставить заявку на хранение</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetNotFound}
                    className="w-full bg-transparent hover:bg-[#f0f2f5] text-[#606770] font-medium text-xs py-2 rounded-xl transition-all"
                  >
                    ← Ввести другой номер телефона
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={status === "submitting" || getCleanPhone().length < 10}
                  className="w-full bg-[#007bff] text-white font-bold text-lg py-4 rounded-2xl shadow-lg shadow-blue-500/30 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {status === "submitting" ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Проверяем договор...
                    </span>
                  ) : (
                    "Войти в кабинет"
                  )}
                </button>
              )}

              <p className="text-[10px] text-center text-[#606770]/70 leading-tight px-4 pt-1">
                Нажимая кнопку, вы принимаете условия публичной оферты сервиса OtelShin
              </p>
            </form>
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
