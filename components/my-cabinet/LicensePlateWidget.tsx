import React from "react"

interface LicensePlateWidgetProps {
  value: string
}

/**
 * Реалистичный российский автомобильный номер (белый фон, чёрная окантовка,
 * перегородка, код региона и RUS), строго БЕЗ флага.
 */
export default function LicensePlateWidget({ value }: LicensePlateWidgetProps) {
  if (!value) return null

  const cleanValue = value.replace(/[^a-zA-Zа-яА-Я0-9]/g, "").toUpperCase()

  // Стандартный формат РФ: Х 000 ХХ 00(0)
  const ruRegex = /^([A-ZА-Я])(\d{3})([A-ZА-Я]{2})(\d{2,3})$/
  const match = cleanValue.match(ruRegex)

  if (match) {
    const [, char1, nums, char2, region] = match
    return (
      <div
        className="inline-flex items-stretch bg-white text-black border-[1.5px] border-black rounded-[5px] shadow-sm select-none overflow-hidden h-[30px] font-sans"
        title={`Госномер: ${value}`}
      >
        {/* Основная часть: буква + 3 цифры + 2 буквы */}
        <div className="flex items-baseline px-2 gap-0.5 self-center">
          <span className="text-[13px] font-bold leading-none">{char1}</span>
          <span className="text-[19px] font-extrabold leading-none tracking-wider mx-0.5">
            {nums}
          </span>
          <span className="text-[13px] font-bold leading-none">{char2}</span>
        </div>

        {/* Вертикальный разделитель */}
        <div className="w-[1.5px] bg-black h-full" />

        {/* Правая секция: код региона + RUS (без флага) */}
        <div className="flex flex-col items-center justify-center min-w-[30px] px-1.5 py-[2px]">
          <span className="text-[12px] font-extrabold leading-none">{region}</span>
          <span className="text-[7px] font-bold leading-none tracking-wider mt-[2px] text-neutral-800">
            RUS
          </span>
        </div>
      </div>
    )
  }

  // Запасной вариант для нестандартных номеров (например, старого образца или других регионов)
  return (
    <div
      className="inline-flex items-center px-2.5 h-[30px] bg-white border-[1.5px] border-black rounded-[5px] text-black font-bold text-sm tracking-wider shadow-sm whitespace-nowrap select-none font-sans"
      title={`Госномер: ${value}`}
    >
      {value.toUpperCase()}
    </div>
  )
}
