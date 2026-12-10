"use client"

import type React from "react"
import Link from "next/link"
import { AvitoIcon, YandexMapsPinIcon } from "@/components/icons"
import { GOAL_RATING_BADGE_CLICK, reachGoal } from "@/lib/analytics"
import { cn } from "@/lib/utils"

export const YANDEX_ORG_ID = "182638846687"

function GoldStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="#F59E0B"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2.25l2.84 5.75 6.35.92-4.6 4.48 1.09 6.32L12 16.73l-5.68 2.99 1.09-6.32-4.6-4.48 6.35-.92L12 2.25z" />
    </svg>
  )
}

function scrollToTestimonials(
  e: React.MouseEvent<HTMLAnchorElement>,
  location: string,
  type: string
) {
  reachGoal(GOAL_RATING_BADGE_CLICK, { location, type })
  const el = document.getElementById("testimonials")
  if (el) {
    e.preventDefault()
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

interface HeaderRatingBadgeProps {
  className?: string
}

/**
 * Компактный бейдж рейтинга для шапки сайта в едином стиле с кнопками OtelShin.
 */
export function HeaderRatingBadge({ className }: HeaderRatingBadgeProps) {
  return (
    <Link
      href="/#testimonials"
      onClick={(e) => scrollToTestimonials(e, "header_desktop", "header_combined")}
      aria-label="Рейтинг ОТЕЛЬШИН 5,0 — отзывы на Авито и Яндекс.Картах"
      title="Смотреть отзывы клиентов ОТЕЛЬШИН"
      className={cn(
        "rounded-lg bg-white hover:bg-blue-50/70 border border-gray-200 hover:border-blue-400 shadow-sm px-2.5 py-1 transition-all duration-200 select-none no-underline inline-flex flex-col items-start justify-center",
        className
      )}
    >
      <div className="flex items-center gap-1">
        <AvitoIcon className="w-3.5 h-3.5 flex-shrink-0" />
        <YandexMapsPinIcon className="w-3.5 h-3.5 -ml-0.5 flex-shrink-0" />
        <span className="text-[13px] font-extrabold text-gray-900 leading-none tracking-tight tabular-nums ml-0.5">
          5,0
        </span>
        <span className="flex items-center gap-0.5" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <GoldStar key={index} className="w-2.5 h-2.5" />
          ))}
        </span>
      </div>
      <div className="mt-0.5">
        <span className="text-[9.5px] leading-none text-gray-500 font-medium whitespace-nowrap">
          Отзывы • Авито и Яндекс
        </span>
      </div>
    </Link>
  )
}

interface YandexOfficialRatingBadgeProps {
  theme?: "light" | "dark"
  className?: string
}

/**
 * Официальный бейдж рейтинга Яндекс Бизнеса.
 * Как только на Яндекс.Картах для организации 182638846687 накопится достаточно оценок
 * и появится числовой рейтинг, виджет автоматически обновится и покажет живую оценку и жёлтые звёзды.
 */
export function YandexOfficialRatingBadge({
  theme = "light",
  className,
}: YandexOfficialRatingBadgeProps) {
  const src = `https://yandex.ru/sprav/widget/rating-badge/${YANDEX_ORG_ID}?type=rating${
    theme === "dark" ? "&theme=dark" : ""
  }`

  return (
    <div className={cn("inline-block w-[150px] h-[50px] rounded-xl overflow-hidden flex-shrink-0", className)}>
      <iframe
        src={src}
        width={150}
        height={50}
        loading="lazy"
        title="Рейтинг ОТЕЛЬШИН в Яндексе"
        className="block w-[150px] h-[50px] border-0 overflow-hidden"
      />
    </div>
  )
}

interface HeroRatingsBarProps {
  className?: string
}

/**
 * Панель рейтингов для первого экрана: объединяет карточку Авито и официальный виджет Яндекса.
 */
export function HeroRatingsBar({ className }: HeroRatingsBarProps) {
  return (
    <div
      className={cn(
        "inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5 sm:gap-3 bg-white/90 backdrop-blur-sm px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl border border-gray-100 shadow-sm",
        className
      )}
    >
      <Link
        href="/#testimonials"
        onClick={(e) => scrollToTestimonials(e, "hero", "avito")}
        aria-label="Рейтинг ОТЕЛЬШИН 5,0 на Авито — перейти к отзывам"
        title="Смотреть отзывы клиентов на Авито"
        className="h-[50px] min-w-[150px] px-3.5 rounded-xl bg-slate-50/90 hover:bg-blue-50/70 border border-gray-200/70 hover:border-blue-300 transition-all duration-200 inline-flex flex-col items-start justify-center select-none no-underline"
      >
        <div className="flex items-center gap-1.5">
          <AvitoIcon className="w-4 h-4 flex-shrink-0" />
          <span className="text-[16px] font-extrabold text-gray-900 leading-none tracking-tight tabular-nums">
            5,0
          </span>
          <span className="flex items-center gap-0.5" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <GoldStar key={index} className="w-3.5 h-3.5" />
            ))}
          </span>
        </div>
        <div className="mt-1">
          <span className="text-[10.5px] leading-none text-gray-500 font-medium whitespace-nowrap">
            Рейтинг на Авито
          </span>
        </div>
      </Link>

      <div className="hidden sm:block w-px h-8 bg-gray-200/80" aria-hidden="true" />

      <div className="inline-flex items-center justify-center h-[50px] w-[150px] rounded-xl overflow-hidden border border-gray-200/70 hover:border-blue-300 transition-colors flex-shrink-0 bg-[#F6F6F6]">
        <YandexOfficialRatingBadge theme="light" className="rounded-none" />
      </div>
    </div>
  )
}
