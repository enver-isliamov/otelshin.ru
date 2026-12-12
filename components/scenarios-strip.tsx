"use client"

import { Wrench, Building2, Feather, Car, ArrowUpRight } from "lucide-react"

const SCENARIOS = [
  {
    title: "Прямо с шиномонтажа",
    description: "Переобулись? Подъедем к боксу от 30 минут и заберём снятый комплект.",
    icon: Wrench,
    iconClasses: "text-blue-600 bg-blue-50",
  },
  {
    title: "Освободить балкон в ЖК",
    description: "Заберём колёса от подъезда — без грязи в лифте и запаха резины дома.",
    icon: Building2,
    iconClasses: "text-indigo-600 bg-indigo-50",
  },
  {
    title: "0 кг тяжестей в руках",
    description: "Комплект весит 60–80 кг: сами вынесем, погрузим и сохраним салон чистым.",
    icon: Feather,
    iconClasses: "text-rose-600 bg-rose-50",
  },
  {
    title: "2+ авто в семье",
    description: "Все комплекты в одном цифровом ЛК с историей сезонов и VIP-приоритетом.",
    icon: Car,
    iconClasses: "text-emerald-600 bg-emerald-50",
  },
]

export default function ScenariosStrip() {
  const scrollToPricing = () => {
    const pricing = document.querySelector('[data-section="pricing"]')
    if (pricing) {
      pricing.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  return (
    <section
      aria-label="Жизненные сценарии хранения"
      className="bg-white border-y border-gray-200/70 py-5 md:py-6"
    >
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SCENARIOS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={scrollToPricing}
              className="group text-left bg-gray-50/70 hover:bg-blue-50/50 border border-gray-200/80 hover:border-blue-300 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl ${item.iconClasses} flex items-center justify-center flex-shrink-0`}
                  >
                    <item.icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-bold text-gray-900 leading-snug">
                    {item.title}
                  </span>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              </div>

              <p className="text-xs text-gray-600 leading-relaxed mt-2.5">{item.description}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
