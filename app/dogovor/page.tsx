import fs from "fs"
import path from "path"
import type { Metadata } from "next"
import Link from "next/link"
import TariffSelector from "@/components/tariff-selector"

export const metadata: Metadata = {
  title: "Публичная оферта — OtelShin",
  description:
    "Публичная оферта на оказание услуг сезонного хранения шин OtelShin в Симферополе: условия хранения, ответственность сторон, форс-мажор и реквизиты.",
  alternates: {
    canonical: "https://www.otelshin.ru/dogovor",
  },
}

const dogovorPath = path.join(process.cwd(), "app", "dogovor", "Dogovor.md")
let contractText = ""
try {
  contractText = fs.readFileSync(dogovorPath, "utf8")
} catch (err) {
  console.error("Dogovor.md not found:", err)
  contractText = "Текст публичной оферты временно недоступен."
}

function isSectionHeading(block: string): boolean {
  const trimmed = block.trim()
  return /^\d+\.\s+[^\n]+$/.test(trimmed) && trimmed === trimmed.toUpperCase()
}

export default function DogovorPage() {
  const blocks = contractText
    .split(/\r?\n\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .filter(
      (b) =>
        b !== "ПУБЛИЧНАЯ ОФЕРТА НА ОКАЗАНИЕ УСЛУГ ПО ХРАНЕНИЮ ШИН" &&
        b !== "(редакция от 2026 г.)"
    )

  return (
    <div className="py-10 lg:py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8 lg:p-10">
          <div className="mb-6 pb-5 border-b border-gray-100">
            <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-3">
              Редакция от 2026 г.
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
              Публичная оферта на оказание услуг по хранению шин
            </h1>
          </div>

          <div className="space-y-3">
            {blocks.map((block, index) =>
              isSectionHeading(block) ? (
                <h2
                  key={index}
                  className="text-base sm:text-lg font-bold text-gray-900 pt-4 pb-1 border-b border-gray-100"
                >
                  {block}
                </h2>
              ) : (
                <p
                  key={index}
                  className="text-sm text-gray-700 leading-relaxed whitespace-pre-line"
                >
                  {block}
                </p>
              )
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <TariffSelector />
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/privacy" className="text-blue-600 hover:underline">
              Политика конфиденциальности
            </Link>
            <Link href="/personal-data" className="text-blue-600 hover:underline">
              Обработка персональных данных
            </Link>
            <Link href="/about" className="text-blue-600 hover:underline">
              О нас
            </Link>
            <Link href="/contacts" className="text-blue-600 hover:underline">
              Контакты
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
