"use client"

import type React from "react"
import Link from "next/link"
import { AvitoIcon } from "@/components/icons"
import { GOAL_RATING_BADGE_CLICK, reachGoal } from "@/lib/analytics"
import { cn } from "@/lib/utils"

export const YANDEX_ORG_ID = "182638846687"

function GoldStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="#FFCC00"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2.25l2.84 5.75 6.35.92-4.6 4.48 1.09 6.32L12 16.73l-5.68 2.99 1.09-6.32-4.6-4.48 6.35-.92L12 2.25z" />
    </svg>
  )
}

interface OrganizationRatingBadgeProps {
  variant?: "default" | "compact"
  location: string
  className?: string
}

/**
 * Компактный бейдж рейтинга организации по реальным отзывам клиентов (в стиле виджета Яндекса).
 */
export function OrganizationRatingBadge({
  variant = "default",
  location,
  className,
}: OrganizationRatingBadgeProps) {
  const isCompact = variant === "compact"

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    reachGoal(GOAL_RATING_BADGE_CLICK, { location, type: "custom" })
    const el = document.getElementById("testimonials")
    if (el) {
      e.preventDefault()
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  return (
    <Link
      href="/#testimonials"
      onClick={handleClick}
      aria-label="Рейтинг ОТЕЛЬШИН 5,0 по отзывам клиентов — перейти к отзывам"
      title="Смотреть отзывы клиентов ОТЕЛЬШИН"
      className={cn(
        "inline-flex flex-col items-start justify-center rounded-xl bg-[#F6F6F6] hover:bg-[#EFEFEF] border border-gray-200/80 hover:border-gray-300/80 transition-all duration-200 select-none no-underline",
        isCompact ? "px-2.5 py-1.5" : "px-3.5 py-2 shadow-sm hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <AvitoIcon className={isCompact ? "w-3.5 h-3.5 flex-shrink-0" : "w-4 h-4 flex-shrink-0"} />
        <span
          className={
            isCompact
              ? "text-[14px] font-extrabold text-gray-900 leading-none tracking-tight tabular-nums"
              : "text-[17px] font-extrabold text-gray-900 leading-none tracking-tight tabular-nums"
          }
        >
          5,0
        </span>
        <span className="flex items-center gap-0.5" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <GoldStar key={index} className={isCompact ? "w-3 h-3" : "w-3.5 h-3.5"} />
          ))}
        </span>
      </div>
      <div className={isCompact ? "mt-0.5" : "mt-1"}>
        <span
          className={
            isCompact
              ? "text-[9.5px] leading-none text-gray-500 font-medium whitespace-nowrap"
              : "text-[11px] leading-tight text-gray-500 font-medium whitespace-nowrap"
          }
        >
          Рейтинг по отзывам • Авито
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
    <div className={cn("inline-block w-[150px] h-[50px] rounded overflow-hidden flex-shrink-0", className)}>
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
