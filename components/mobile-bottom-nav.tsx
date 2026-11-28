"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Settings, Info, Phone, User } from "lucide-react"
import { reachGoal, GOAL_LK_CLICK } from "@/lib/analytics"

export default function MobileBottomNav() {
  const pathname = usePathname()
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  const navItems = [
    { href: "/", icon: Home, label: "Главная" },
    { href: "/services", icon: Settings, label: "Услуги" },
    { href: "/about", icon: Info, label: "О нас" },
    { href: "/contacts", icon: Phone, label: "Контакты" },
  ]

  useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== "undefined") {
        if (window.scrollY > lastScrollY && window.scrollY > 100) {
          setIsVisible(false)
        } else {
          setIsVisible(true)
        }
        setLastScrollY(window.scrollY)
      }
    }

    if (typeof window !== "undefined") {
      window.addEventListener("scroll", controlNavbar)
      return () => {
        window.removeEventListener("scroll", controlNavbar)
      }
    }
  }, [lastScrollY])

  return (
    <nav
      className={`md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 transition-transform duration-300 ${
        isVisible ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around py-1.5 px-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center py-1.5 px-2 rounded-lg transition-all duration-200 ${
                isActive ? "text-blue-600 bg-blue-50" : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className={`w-5 h-5 mb-0.5 ${isActive ? "text-blue-600" : "text-gray-600"}`} />
              <span className={`text-[11px] font-medium ${isActive ? "text-blue-600" : "text-gray-600"}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -top-0.5 left-1/2 transform -translate-x-1/2 w-7 h-0.5 bg-blue-600 rounded-full" />
              )}
            </Link>
          )
        })}

        {/* Личный кабинет */}
        <a
          href="https://my.otelshin.ru"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => reachGoal(GOAL_LK_CLICK, { location: "mobile_bottom_nav" })}
          className="relative flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-gray-50 transition-all duration-200"
        >
          <User className="w-5 h-5 mb-0.5 text-blue-600" />
          <span className="text-[11px] font-medium text-blue-600">Кабинет</span>
        </a>
      </div>
    </nav>
  )
}
