import { CheckCircle2, XCircle, MinusCircle, ShieldCheck } from "lucide-react"

type CellTone = "good" | "warn" | "bad" | "neutral"

interface ComparisonCell {
  text: string
  tone: CellTone
}

interface ComparisonRow {
  criterion: string
  balcony: ComparisonCell
  garage: ComparisonCell
  tireShop: ComparisonCell
  otelshin: ComparisonCell
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: "Температура и защита резины (ГОСТ)",
    balcony: {
      text: "Жара до +50 °C летом и мороз зимой — микротрещины и пересыхание",
      tone: "bad",
    },
    garage: {
      text: "Сырость, перепады температур и риск коррозии дисков",
      tone: "bad",
    },
    tireShop: {
      text: "Часто неотапливаемые контейнеры или навесы",
      tone: "warn",
    },
    otelshin: {
      text: "Сухой закрытый склад +10…+20 °C без солнца и влаги по ГОСТ",
      tone: "good",
    },
  },
  {
    criterion: "Погрузка и чистота салона",
    balcony: {
      text: "Носить 60–80 кг через лифт и квартиру, запах резины дома",
      tone: "bad",
    },
    garage: {
      text: "Грузить грязные колёса в багажник и везти самому",
      tone: "warn",
    },
    tireShop: {
      text: "Привязка к одному боксу, везти самому при смене мастера",
      tone: "warn",
    },
    otelshin: {
      text: "Бесплатно заберём от дома, офиса или любого шиномонтажа",
      tone: "good",
    },
  },
  {
    criterion: "Геометрия и защита от деформации",
    balcony: {
      text: "Лежат как поместятся — риск деформации борта и боковин",
      tone: "bad",
    },
    garage: {
      text: "Рядом с инструментами, маслами и бытовой химией",
      tone: "bad",
    },
    tireShop: {
      text: "Плотная штабелировка ради экономии площади",
      tone: "warn",
    },
    otelshin: {
      text: "Профильные стеллажи с учётом хранения с дисками или без",
      tone: "good",
    },
  },
  {
    criterion: "Договор и защита от путаницы",
    balcony: {
      text: "Занимает 1–2 м² полезной площади квартиры",
      tone: "warn",
    },
    garage: {
      text: "Риск вскрытия или подтопления без компенсации",
      tone: "bad",
    },
    tireShop: {
      text: "Часто бумажная бирка или запись в тетради",
      tone: "warn",
    },
    otelshin: {
      text: "Официальный договор, фотофиксация, запись марки и DOT-кода",
      tone: "good",
    },
  },
  {
    criterion: "Онлайн-учёт и напоминания",
    balcony: { text: "Нет", tone: "neutral" },
    garage: { text: "Нет", tone: "neutral" },
    tireShop: { text: "Звонить и уточнять вручную", tone: "warn" },
    otelshin: {
      text: "Личный кабинет my.otelshin.ru и Telegram-бот: ячейка и срок 24/7",
      tone: "good",
    },
  },
]

function ToneIcon({ tone }: { tone: CellTone }) {
  if (tone === "good") {
    return <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
  }
  if (tone === "bad") {
    return <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
  }
  if (tone === "warn") {
    return <MinusCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
  }
  return <MinusCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
}

export default function StorageComparison() {
  return (
    <section className="py-12 md:py-16 bg-white w-full max-w-full overflow-hidden">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 text-balance">
            Где выгоднее и безопаснее хранить шины?
          </h2>
          <p className="text-sm md:text-base text-gray-600 text-balance">
            Честное сравнение домашних способов и стихийных складов с условиями шинного отеля
            OtelShin
          </p>
        </div>

        {/* Desktop 5-Column Comparison Table */}
        <div className="hidden lg:block bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/80 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="py-4 px-5 w-[18%]">Критерий</th>
                <th className="py-4 px-4 w-[20%]">Балкон / квартира</th>
                <th className="py-4 px-4 w-[20%]">Гараж / подвал</th>
                <th className="py-4 px-4 w-[19%]">Обычный шиномонтаж</th>
                <th className="py-4 px-5 w-[23%] bg-blue-50/80 text-blue-900 normal-case">
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700">
                    <ShieldCheck className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <span>OtelShin • от 500 ₽/мес</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion} className="hover:bg-gray-50/40 transition-colors">
                  <td className="py-4 px-5 font-semibold text-gray-900 align-top">
                    {row.criterion}
                  </td>
                  <td className="py-4 px-4 text-gray-600 align-top">
                    <div className="flex items-start gap-2">
                      <ToneIcon tone={row.balcony.tone} />
                      <span>{row.balcony.text}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-600 align-top">
                    <div className="flex items-start gap-2">
                      <ToneIcon tone={row.garage.tone} />
                      <span>{row.garage.text}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-600 align-top">
                    <div className="flex items-start gap-2">
                      <ToneIcon tone={row.tireShop.tone} />
                      <span>{row.tireShop.text}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 bg-blue-50/50 text-gray-900 font-medium align-top">
                    <div className="flex items-start gap-2">
                      <ToneIcon tone={row.otelshin.tone} />
                      <span>{row.otelshin.text}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile & Tablet Stacked Cards */}
        <div className="lg:hidden space-y-3">
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.criterion}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 space-y-3"
            >
              <h3 className="font-bold text-sm text-gray-900">{row.criterion}</h3>

              <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3">
                <div className="text-[11px] font-bold uppercase tracking-wide text-blue-700 mb-1">
                  OtelShin • от 500 ₽/мес
                </div>
                <div className="flex items-start gap-2 text-xs text-gray-900 font-medium leading-relaxed">
                  <ToneIcon tone={row.otelshin.tone} />
                  <span>{row.otelshin.text}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2">
                  <ToneIcon tone={row.balcony.tone} />
                  <div>
                    <span className="font-semibold text-gray-700">Балкон: </span>
                    <span>{row.balcony.text}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <ToneIcon tone={row.garage.tone} />
                  <div>
                    <span className="font-semibold text-gray-700">Гараж: </span>
                    <span>{row.garage.text}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <ToneIcon tone={row.tireShop.tone} />
                  <div>
                    <span className="font-semibold text-gray-700">Шиномонтаж: </span>
                    <span>{row.tireShop.text}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
