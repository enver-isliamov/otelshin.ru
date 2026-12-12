"use client"

import Link from "next/link"
import { Phone, MapPin, Clock, Circle } from "lucide-react"
import {
  CALL_PHONE,
  CALL_PHONE_RAW,
  MAX_URL,
  getWhatsAppUrl,
  getTelegramUrl,
} from "@/lib/contacts"
import {
  reachGoal,
  GOAL_PHONE_CLICK,
  GOAL_WHATSAPP_CLICK,
  GOAL_TELEGRAM_CLICK,
  GOAL_MAX_CLICK,
} from "@/lib/analytics"
import { WhatsAppIcon, TelegramIcon, MaxIcon } from "@/components/icons"
import { YandexOfficialRatingBadge } from "@/components/rating-badge"

export default function Footer() {
  const footerMessage = "Здравствуйте! Хочу узнать про сезонное хранение шин в Симферополе."

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-8 items-start">
          {/* Company Info + SEO */}
          <div>
            <div className="flex items-center space-x-2.5 mb-2.5">
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-md transform rotate-12 relative overflow-hidden">
                  <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center transform -rotate-12">
                    <Circle className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="absolute inset-0 -top-1 -left-1 w-3 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent transform rotate-45 animate-shimmer"></div>
                </div>
              </div>
              <span className="text-lg font-bold">
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Otel
                </span>
                <span className="text-white">Shin</span>
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
              Сезонное хранение шин и колёс в Симферополе — шинный отель с климат-контролем по
              ГОСТ. Бесплатный вывоз резины от подъезда, офиса или шиномонтажа, детейлинг-мойка и
              консервация.
            </p>
          </div>

          {/* Minimalist Contacts */}
          <div>
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-2.5">
              Контакты
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${CALL_PHONE_RAW}`}
                onClick={() => reachGoal(GOAL_PHONE_CLICK, { location: "footer" })}
                className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-white hover:text-blue-400 transition-colors"
                title="Позвонить нам"
              >
                <Phone className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>{CALL_PHONE}</span>
              </a>

              <div className="flex items-center gap-2">
                <a
                  href={MAX_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => reachGoal(GOAL_MAX_CLICK, { location: "footer" })}
                  aria-label="Написать в MAX"
                  title="Написать в MAX"
                  className="w-8 h-8 rounded-full bg-violet-600/90 hover:bg-violet-500 text-white flex items-center justify-center transition-all hover:scale-105"
                >
                  <MaxIcon className="w-4 h-4" />
                </a>

                <a
                  href={getWhatsAppUrl(footerMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => reachGoal(GOAL_WHATSAPP_CLICK, { location: "footer" })}
                  aria-label="Написать в WhatsApp"
                  title="Написать в WhatsApp"
                  className="w-8 h-8 rounded-full bg-emerald-600/90 hover:bg-emerald-500 text-white flex items-center justify-center transition-all hover:scale-105"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>

                <a
                  href={getTelegramUrl(footerMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => reachGoal(GOAL_TELEGRAM_CLICK, { location: "footer" })}
                  aria-label="Написать в Telegram (@EnrikeTomas)"
                  title="Написать в Telegram (@EnrikeTomas)"
                  className="w-8 h-8 rounded-full bg-sky-500/90 hover:bg-sky-400 text-white flex items-center justify-center transition-all hover:scale-105"
                >
                  <TelegramIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2">
              <MapPin className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
              <span>г. Симферополь — бесплатный выезд по всему городу</span>
            </div>
          </div>

          {/* Working Hours & Rating */}
          <div>
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-2.5">
              Режим работы
            </h3>
            <div className="flex flex-wrap items-center justify-between md:flex-col md:items-start gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400">
                <Clock className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <div>
                  <p className="text-gray-200 font-medium">Ежедневно: 9:00 – 21:00</p>
                  <p className="text-xs text-gray-500">На связи в мессенджерах</p>
                </div>
              </div>
              <YandexOfficialRatingBadge theme="dark" />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-5 pt-4 text-center space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm">
            <Link
              href="/privacy"
              className="text-gray-400 hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              Политика конфиденциальности
            </Link>
            <span className="text-gray-700 hidden sm:inline" aria-hidden="true">
              •
            </span>
            <Link
              href="/personal-data"
              className="text-gray-400 hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              Обработка персональных данных
            </Link>
            <span className="text-gray-700 hidden sm:inline" aria-hidden="true">
              •
            </span>
            <Link
              href="/dogovor"
              className="text-gray-400 hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              Публичная оферта
            </Link>
          </div>
          <div className="text-gray-400 text-xs sm:text-sm space-y-1">
            <p>&copy; Все права защищены. 2026</p>
            <p className="text-gray-500 text-xs">
              Весь контент сайта защищён авторским правом и принадлежит правообладателю.
            </p>
            <p className="text-gray-500 text-[11px] pt-0.5">
              OtelShin • Самозанятый Ислямов Э. Я. •{" "}
              <a href="mailto:enver@isliamov.ru" className="hover:text-gray-300 transition-colors">
                enver@isliamov.ru
              </a>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%) rotate(45deg);
          }
          100% {
            transform: translateX(200%) rotate(45deg);
          }
        }
        .animate-shimmer {
          animation: shimmer 4s infinite;
        }
      `}</style>
    </footer>
  )
}
