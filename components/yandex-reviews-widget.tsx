"use client"

import { ExternalLink, Star } from "lucide-react"
import { YandexMapsPinIcon } from "@/components/icons"

export default function YandexReviewsWidget() {
  return (
    <div className="mt-10 md:mt-12 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-gray-50/80 to-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
              <YandexMapsPinIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                Отзывы на Яндекс.Картах
              </h3>
              <p className="text-xs text-gray-500">Независимые оценки наших клиентов</p>
            </div>
          </div>

          <a
            href="https://yandex.ru/maps/org/otelshin/182638846687/reviews/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap"
          >
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Оставить отзыв</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="w-full bg-white px-2 sm:px-6 py-3 flex justify-center">
          <div className="w-full max-w-[760px] h-[430px] sm:h-[460px] rounded-lg overflow-hidden bg-white">
            <iframe
              src="https://yandex.ru/maps-reviews-widget/182638846687?comments"
              className="block w-full h-full border-0"
              title="Отзывы ОТЕЛЬШИН на Яндекс.Картах"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
