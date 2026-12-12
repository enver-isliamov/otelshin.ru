import type { Metadata } from "next"
import Link from "next/link"
import {
  ShieldCheck,
  Truck,
  Sparkles,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  Quote,
  Calendar,
  Star,
  Warehouse,
} from "lucide-react"
import AboutCTA from "./AboutCTA"
import Testimonials from "@/components/testimonials"
import { HeroRatingsBar } from "@/components/rating-badge"

export const metadata: Metadata = {
  title: "О сервисе OtelShin — Сезонное хранение шин в Симферополе с 2019 года",
  description:
    "История сервиса OtelShin в Симферополе, принципы работы, личная ответственность основателя, условия закрытого склада по ГОСТ и отзывы реальных клиентов.",
  keywords:
    "OtelShin о компании, хранение шин Симферополь история, профессиональное хранение шин, закрытый склад шин Симферополь, Энвер Ислямов OtelShin",
  authors: [{ name: "OtelShin" }],
  creator: "OtelShin",
  publisher: "OtelShin",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "О сервисе OtelShin — Сезонное хранение шин в Симферополе с 2019 года",
    description:
      "Работаем с 2019 года в Симферополе: бесплатный вывоз от двери, закрытый сухой склад по ГОСТ, официальный договор и личный кабинет.",
    type: "website",
    locale: "ru_RU",
    siteName: "OtelShin",
  },
  twitter: {
    card: "summary_large_image",
    title: "О сервисе OtelShin — Сезонное хранение шин в Симферополе",
    description:
      "Работаем с 2019 года в Симферополе: бесплатный вывоз от двери, закрытый сухой склад по ГОСТ и официальный договор.",
  },
  alternates: {
    canonical: "https://www.otelshin.ru/about",
  },
}

const KEY_METRICS = [
  {
    value: "с 2019 г.",
    label: "Работаем в Симферополе",
    icon: Calendar,
    iconBg: "bg-blue-50 text-blue-600",
  },
  {
    value: "5,0 / 5",
    label: "Средняя оценка по отзывам клиентов",
    icon: Star,
    iconBg: "bg-amber-50 text-amber-500",
  },
  {
    value: "от 30 мин",
    label: "Бесплатный выезд по городу",
    icon: Truck,
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    value: "ГОСТ 24779-81",
    label: "Закрытый сухой склад",
    icon: Warehouse,
    iconBg: "bg-purple-50 text-purple-600",
  },
]

const PRINCIPLES = [
  {
    badge: "Принцип 1",
    title: "Простота без лишних движений",
    description:
      "Вы не возите и не поднимаете тяжёлые колёса. Бесплатно забираем комплект от подъезда, офиса или сразу после переобувки на шиномонтаже.",
  },
  {
    badge: "Принцип 2",
    title: "Честность и прозрачность",
    description:
      "При приёмке фиксируем марку, размер, состояние и DOT-код каждой шины. Никаких скрытых доплат — ячейка, статус и срок хранения доступны онлайн.",
  },
  {
    badge: "Принцип 3",
    title: "Хранение строго по ГОСТ",
    description:
      "Закрытый сухой склад в Симферополе без доступа посторонних: стабильная температура без прямого солнца, сырости и деформации резины.",
  },
  {
    badge: "Принцип 4",
    title: "Забота о клиенте после приёмки",
    description:
      "На связи ежедневно с 9:00 до 21:00. Заранее напомним об окончании сезона и доставим шины к удобному времени и месту переобувки.",
  },
]

export default function AboutPage() {
  return (
    <div className="bg-white">
      <div className="container mx-auto px-4 max-w-6xl pt-8 lg:pt-12 pb-12">
        {/* Breadcrumbs */}
        <nav aria-label="Хлебные крошки" className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Главная
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-gray-900 font-medium">О компании</span>
        </nav>

        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight mb-4">
            OtelShin — сезонное хранение шин в Симферополе с личной ответственностью
          </h1>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            Берём на себя всю заботу о сменном комплекте колёс: бесплатно приезжаем к дому, офису
            или шиномонтажу, бережно храним на закрытом складе и привозим обратно к сезону.
          </p>
          <HeroRatingsBar className="mt-6" />
        </section>

        {/* 4 Concrete Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mt-8 lg:mt-10 mb-14 lg:mb-20">
          {KEY_METRICS.map((item) => (
            <div
              key={item.value}
              className="bg-gray-50/70 border border-gray-200/80 rounded-2xl p-4 sm:p-5 text-center shadow-sm"
            >
              <div
                className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center mx-auto mb-3`}
              >
                <item.icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="text-xl sm:text-2xl font-bold text-gray-900">{item.value}</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1">{item.label}</div>
            </div>
          ))}
        </section>

        {/* Founder Story + Personal Accountability */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch mb-14 lg:mb-20">
          <div className="lg:col-span-7 space-y-4 text-gray-700 text-sm sm:text-base leading-relaxed flex flex-col justify-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Как появился сервис
            </h2>
            <p>
              Дважды в год каждый водитель сталкивается с одной и той же задачей — куда деть
              тяжёлый и грязный сменный комплект колёс. Носить R17–R20 на балкон многоэтажки,
              пачкать салон, занимать кладовку или сырой гараж неудобно, а для многих
              автовладельцев — ещё и физически тяжело.
            </p>
            <p>
              В 2019 году мы запустили OtelShin в Симферополе из простой идеи — освободить
              водителя от всей рутины с колёсами. Вам никуда не нужно ехать: мы бесплатно приезжаем
              по адресу или прямо к шиномонтажу, оформляем договор, маркируем комплект и увозим на
              сухой закрытый склад.
            </p>
            <p>
              Со временем добавили цифровой личный кабинет и Telegram-бота — теперь каждый клиент в
              любой момент видит статус своих шин, марку, размер, DOT-код, номер складской ячейки и
              срок хранения.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-lg">
              <div>
                <Quote className="w-8 h-8 text-blue-400/80 mb-4" aria-hidden="true" />
                <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                  «Симферополь — город, где репутация строится годами и передаётся из уст в уста. В
                  OtelShin нет обезличенного колл-центра: за приёмку, порядок на складе и
                  своевременную выдачу каждого комплекта я отвечаю лично своим именем. Отдавая нам
                  колёса, вы точно знаете, кто за них отвечает и кто привезёт их обратно к сезону.»
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-white/15">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-blue-500/25 border border-blue-400/40 text-blue-200 font-bold text-sm flex items-center justify-center flex-shrink-0">
                    ЭИ
                  </div>
                  <div>
                    <div className="font-bold text-white text-base">Энвер Ислямов</div>
                    <div className="text-xs text-blue-200/80">Основатель сервиса OtelShin</div>
                  </div>
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                    <span>Личный контроль условий хранения и приёмки</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                    <span>Прямая связь в мессенджерах без роботов и автоответчиков</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                    <span>Более 100 постоянных клиентов в Симферополе</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Numbered Principles */}
        <section className="mb-14 lg:mb-20">
          <div className="text-center max-w-2xl mx-auto mb-8 lg:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Что для нас важно</h2>
            <p className="text-sm sm:text-base text-gray-600">
              Четыре правила, на которых держится работа сервиса каждый сезон
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {PRINCIPLES.map((item) => (
              <div
                key={item.badge}
                className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow"
              >
                <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full mb-3">
                  {item.badge}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* What We Offer — 3 Product Cards */}
        <section className="mb-14 lg:mb-20">
          <div className="text-center max-w-2xl mx-auto mb-8 lg:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Что мы предлагаем</h2>
            <p className="text-sm sm:text-base text-gray-600">
              Всё для бережного межсезонного хранения и ухода за вашими колёсами
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                    <Truck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                    от 500 ₽ / мес
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Сезонное хранение с вывозом</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-5">
                  Хранение комплектов R13–R20+ с дисками и без. Бесплатный забор от дома, офиса или
                  шиномонтажа по всему Симферополю.
                </p>
              </div>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>Выбрать тариф</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-full">
                    от 600 ₽ / комплект
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Детейлинг-мойка и консервация
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-5">
                  Мойка, сушка и обработка защитным составом, чтобы резина не пересыхала и выглядела
                  как новая к следующему сезону.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>Подробнее об услугах</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <Smartphone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                    Онлайн 24/7
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Личный кабинет и Telegram-бот</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-5">
                  Карточка комплекта, номер ячейки, DOT-код, история сезонов и Индекс доверия клиента
                  всегда под рукой в вашем телефоне.
                </p>
              </div>
              <a
                href="https://my.otelshin.ru"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>Открыть личный кабинет</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Official Contract & Guarantee Highlight */}
        <section>
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 lg:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold mb-2">
                  Официальный договор и фиксация каждого комплекта
                </h2>
                <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                  При передаче колёс оформляем договор, фиксируем параметры, состояние и DOT-код
                  каждой шины, проводим фотофиксацию и закрепляем комплект за персональной ячейкой на
                  закрытом складе.
                </p>
              </div>
            </div>

            <div className="flex-shrink-0">
              <Link
                href="/dogovor"
                className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm px-5 py-3 rounded-xl shadow-sm transition-colors w-full lg:w-auto"
              >
                <span>Ознакомиться с договором</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Full-bleed Reviews Carousel + Yandex Widget */}
      <Testimonials />

      {/* Bottom CTA */}
      <div className="container mx-auto px-4 max-w-6xl py-12 lg:py-16">
        <AboutCTA />
      </div>
    </div>
  )
}
