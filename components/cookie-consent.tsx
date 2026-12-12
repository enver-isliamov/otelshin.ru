"use client"

import { useState, useEffect } from "react"

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [isMyHost, setIsMyHost] = useState(false)

  useEffect(() => {
    try {
      const host = window.location.hostname
      const myHost = host.startsWith("my.") || window.location.pathname.startsWith("/my")
      setIsMyHost(myHost)

      const acceptedStorage = localStorage.getItem("otelshin_cookie_consent") === "1"
      const acceptedCookie = document.cookie.includes("otelshin_cookie_consent=1")
      if (!acceptedStorage && !acceptedCookie) {
        const timer = setTimeout(() => setVisible(true), 600)
        return () => clearTimeout(timer)
      }
    } catch {
      // ignore storage access errors
    }
  }, [])

  const handleAccept = () => {
    try {
      localStorage.setItem("otelshin_cookie_consent", "1")
    } catch {
      // ignore
    }
    const domainAttr = window.location.hostname.endsWith("otelshin.ru")
      ? "; domain=.otelshin.ru"
      : ""
    document.cookie = `otelshin_cookie_consent=1; path=/; max-age=31536000; SameSite=Lax${domainAttr}`
    setVisible(false)
  }

  if (!visible) return null

  const privacyHref = isMyHost ? "https://www.otelshin.ru/privacy" : "/privacy"

  return (
    <div
      role="region"
      aria-label="Уведомление об использовании cookie"
      className={`fixed ${
        isMyHost ? "top-16 md:top-auto md:bottom-5" : "bottom-20 md:bottom-5"
      } left-3 right-3 md:left-auto md:right-5 md:max-w-md z-40 bg-gray-900/95 backdrop-blur-md text-white rounded-2xl px-4 py-3 shadow-xl border border-white/10 flex items-center justify-between gap-3`}
    >
      <p className="text-[11px] sm:text-xs text-gray-200 leading-snug">
        Мы используем файлы cookie для удобной работы сайта и аналитики. Продолжая использование,
        вы соглашаетесь с{" "}
        <a
          href={privacyHref}
          target={isMyHost ? "_blank" : undefined}
          rel={isMyHost ? "noopener noreferrer" : undefined}
          className="text-blue-300 hover:text-blue-200 underline underline-offset-2"
        >
          Политикой конфиденциальности
        </a>
        .
      </p>
      <button
        type="button"
        onClick={handleAccept}
        className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors flex-shrink-0"
      >
        Понятно
      </button>
    </div>
  )
}
