import type { Metadata } from "next"
import MyCabinetApp from "@/components/my-cabinet/MyCabinetApp"

export const metadata: Metadata = {
  title: "Личный кабинет | Отель Шин",
  description: "Личный кабинет клиента сервиса сезонного хранения шин Отель Шин в Симферополе.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function MyCabinetPage() {
  return <MyCabinetApp />
}
