"use client"

import { ExternalLink, MapPin, Star } from "lucide-react"
import { YandexOfficialRatingBadge } from "@/components/rating-badge"

export default function YandexReviewsWidget() {
  return (
    <div className="mt-10 md:mt-12 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                Отзывы на Яндекс.Картах
              </h3>
              <p className="text-xs text-gray-500">Независимые оценки наших клиентов</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <YandexOfficialRatingBadge theme="light" />
            <a
              href="https://yandex.ru/maps/org/otelshin/182638846687/reviews/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Оставить отзыв</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="w-full h-[520px] sm:h-[560px] relative bg-white">
          <iframe
            src="https://yandex.ru/maps-reviews-widget/182638846687?comments"
            className="w-full h-full border-0"
            title="Отзывы ОТЕЛЬШИН на Яндекс.Картах"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  )
}
