"use client"

import type React from "react"
import { useState, useEffect, useCallback, useRef } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { Star, ChevronLeft, ChevronRight, X } from "lucide-react"
import YandexReviewsWidget from "@/components/yandex-reviews-widget"
import { AvitoIcon } from "@/components/icons"

interface ReviewItem {
  name: string
  text: string
  rating: number
  avatar: string
  role: string
  source?: string
}

const MAX_PREVIEW_LEN = 180
const AVITO_PROFILE_URL =
  "https://www.avito.ru/user/f5333f68f84b96684bfae47e7d8f63e3/profile?src=sharing"

const STATIC_TESTIMONIALS: ReviewItem[] = [
  {
    name: "Денис Грошев",
    text: "Чёткий сервис! Нужно было где-то хранить шины после переезда в Симферополь. Нашел это объявление, быстро договорились по условиям. Энвер подъехал по адресу, на месте заключили договор, отдал шины. По окончании срока договора забрал шины в целости и сохранности. Рекомендую!",
    rating: 5,
    avatar:
      "https://10.img.avito.st/image/1/1.RBbXFLax_v8F01h3x35d_2G14vUF0-r9.zQkFmKZz6nKnAbk9TZ8NMct33L5tReInhWF0ZJCo0cQ?cqp=2.pGdjs5fBvl5-fB-fm84xxYDAkt8GM2Wgr1fOyxua9Q==?height=40&width=40",
    role: "Владелец Mazda CX-7",
  },
  {
    name: "Елена Морозова",
    text: "Пользуюсь услугами уже 3 года. Никаких проблем, всегда вежливое обслуживание и качественное хранение.",
    rating: 5,
    avatar: "/placeholder.svg?height=40&width=40",
    role: "Владелец Volkswagen Polo",
  },
  {
    name: "Виктория",
    text: "Отличная услуга! Энвер подъехал к подъезду дома в договоренное время, осмотрел шины, произвел фото фиксацию, спокойно ответил на поставленные вопросы. Составили договор на определенный срок хранения. Сам выгрузил и загрузил в автомобиль для перевозки. От меня, как заказчика, понадобилось только присутствие при передаче шин и оплата. Действительно очень полезная и важная услуга для девушек водителей !",
    rating: 5,
    avatar:
      "https://70.img.avito.st/image/1/1.gpsQk7axOHLCVJKZd9nxcaYyJHjCVCxw.ORqlS9PUqGmsJpWKD5cnz4BJbKa8S7mAVa7VHyYmePM?height=40&width=40",
    role: "Владелец Mitsubishi Lancer",
  },
  {
    name: "Борис",
    text: "Энвер пунктуален , приехал по указанному мною адресу, забрал на хранение 4 шины, подписали договор хранения на 5 месяцев. Надеюсь на долговременное сотрудничество. С ним можно иметь дело",
    rating: 5,
    avatar: "https://static.avito.ru/stub_avatars/Б/11_48x48.png",
    role: "Владелец Changan",
  },
  {
    name: "Артём",
    text: "Все четко, приехал забрал резину, в ТГ боте все отображается (состояние шин, срок хранения и уведомляшка должна прийти об окончании хранения). Удачи в твоем деле✌️",
    rating: 5,
    avatar:
      "https://00.img.avito.st/image/1/1.dE2fXLayzqRNmwgssyj7piv30sJN_9o.uKUtOcjCXxy-pLx3wDyGeeRDXqLb5quu21GbATLzT_o?cqp=2.pGdjs5fBvl5-fB-fm84xxYDAkt8GM2Wgr1fOyxua9Q==",
    role: "Владелец Volkswagen Passat",
  },
  {
    name: "Максим",
    text: "Договорились с представителем о времени и месте , приехал забрал отвёз резину, после сообщил о приеме и недостатков.Оставил на хранение по заявленному сроку и цене. Спасибо.",
    rating: 5,
    avatar:
      "https://80.img.avito.st/image/1/1.7v15X7axVBSrmKa6ZkyFFM_-SB6rmEAW.U5VcMT4A3bNQxdB2IwQm7Bf_i7dGogLq04AI16-XDGw",
    role: "Владелец Hyundai Solaris",
  },
  {
    name: "Мария Сидорова",
    text: "Очень удобно! Система позволяет отслеживать свои шины онлайн. Доставка работает отлично.",
    rating: 5,
    avatar: "/placeholder.svg?height=40&width=40",
    role: "Владелец Audi A4",
  },
  {
    name: "Дмитрий Козлов",
    text: "Рекомендую всем! Цены адекватные, качество на высоте. Особенно нравится что можно заказать дополнительные услуги.",
    rating: 5,
    avatar: "/placeholder.svg?height=40&width=40",
    role: "Владелец Toyota Camry",
  },
  {
    name: "Марина",
    text: "Удивительно, что не знали раньше про такую услугу! Сам приехал, помог вынести. Объяснил как всё устроено, показал сайт и как зайти в личный кабинет. Видно, что развивается и ценит качество. Спасибо отельшин за то что осводили наш балкон 😌",
    rating: 5,
    avatar:
      "https://90.img.avito.st/image/1/1.0VOMvbaya7peeucc8IYkuDgWd9xeHn8.KzCZqR2y9IgrbB_PtKfQmto4iu_jEVluTyikBhWU5_Y",
    role: "Владелец Volkswagen Polo",
  },
  {
    name: "Мустафа",
    text: "Все прозрачно и комфортно. Как мне раньше не приходило в голову, что можно хранить резину не в квартире)) Приятно иметь дело с таким специалистом! 🙏",
    rating: 5,
    avatar:
      "https://60.img.avito.st/image/1/1.OVo1Ybayg7Pnpl9aUlvbsYHKn9Xnwpc.vBtDmEmCYbNTAjZJI_LE6_Ur_HtAwA5_SQPmN__lBaU",
    role: "Владелец Volkswagen Polo",
  },
  {
    name: "Сергей",
    text: "Приехали вовремя, все как договаривались по телефону. Мне сильно мешали колеса на лоджии. Рад, что быстро все прошло и в моем городе можно так хранить. Через год отзыв дополню, но пока исключительно положительные впечатления. Спасибо.",
    rating: 5,
    avatar:
      "https://40.img.avito.st/image/1/1.Tgd3urax9O6lfUYebsh_7cEb6OSlfeDs.q6JwuALwnhVUZ6EQI0JRzfNmZSLy2HE0U6lUs6YumlA?height=40&width=40",
    role: "Владелец Mercedes C-Class",
  },
  {
    name: "Лени",
    text: "Очень удобно, что сами приезжают забрать, для девочек очень удобная услуга) и есть договор.",
    rating: 5,
    avatar:
      "https://60.img.avito.st/image/1/1.XYFatbax52iIcnOUSYw2a-wU-2KIcvNq.p_XpMThC94NA8K5nx3lwrVyORcVN02arZiNstoFfhiw?height=40&width=40",
    role: "Владелец Skoda Yeti",
  },
  {
    name: "Арсен",
    text: "Очень удобная услуга, Вежливый исполнитель. Встреча состоялась быстро, без каких либо проблем👍🏻",
    rating: 5,
    avatar: "https://static.avito.ru/stub_avatars/А/2_48x48.png",
    role: "Владелец Volkswagen Passat",
  },
  {
    name: "Seyt",
    text: "Отличный сервис, очень порадовала оперативность. В оговоренное время приехали, Сами увезли на сезонное хранение шин сразу после замены, прямо с шиномонтажа. Привезти обещали в нужное место в нужное время. Надеюсь пройдет также гладко. В целом очень удобно, не пришлось напрягать спину и занимать место на балконе.",
    rating: 5,
    avatar: "https://static.avito.ru/stub_avatars/S/2_48x48.png",
    role: "Владелец Nissan Juke",
  },
  {
    name: "leman",
    text: "Всё прошло удачно шины в безопасности, арендатор оказался очень хорошим доброжилательным, отзывчивым.",
    rating: 5,
    avatar: "https://static.avito.ru/stub_avatars/L/9_48x48.png",
    role: "Владелец Nissan Juke",
  },
]

function getTruncatedText(text: string): { preview: string; isTruncated: boolean } {
  const trimmed = text.trim()
  if (trimmed.length <= MAX_PREVIEW_LEN) {
    return { preview: trimmed, isTruncated: false }
  }
  const slice = trimmed.slice(0, MAX_PREVIEW_LEN)
  const lastSpace = slice.lastIndexOf(" ")
  const cut = lastSpace > Math.floor(MAX_PREVIEW_LEN * 0.6) ? slice.slice(0, lastSpace) : slice
  return { preview: `${cut}…`, isTruncated: true }
}

function ReviewAvatar({ name, avatar }: { name: string; avatar: string }) {
  const [imgError, setImgError] = useState(false)
  const hasRealAvatar = Boolean(avatar && !avatar.startsWith("/placeholder") && !imgError)

  if (hasRealAvatar) {
    return (
      <img
        src={avatar}
        alt={name}
        loading="lazy"
        onError={() => setImgError(true)}
        className="w-10 h-10 rounded-full object-cover border border-gray-100 flex-shrink-0"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 border border-blue-100 font-bold text-sm flex items-center justify-center flex-shrink-0"
    >
      {(name || "К").trim().charAt(0).toUpperCase()}
    </div>
  )
}

function ReviewSourceBadge({ source }: { source?: string }) {
  if (source === "site") {
    return (
      <span className="inline-flex items-center text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 px-2 py-0.5 rounded-full flex-shrink-0">
        Сайт
      </span>
    )
  }

  return (
    <a
      href={AVITO_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1 text-[11px] font-semibold bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 px-2 py-0.5 rounded-full transition-colors flex-shrink-0"
      title="Оригинал отзыва на Авито"
    >
      <AvitoIcon className="w-3.5 h-3.5 flex-shrink-0" />
      <span>Авито</span>
    </a>
  )
}

function ReviewStars({ rating }: { rating: number }) {
  const count = Math.min(5, Math.max(1, rating || 5))
  return (
    <div className="flex items-center gap-0.5" aria-label={`Оценка ${count} из 5`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
      ))}
    </div>
  )
}

export default function Testimonials() {
  const [approvedReviews, setApprovedReviews] = useState<ReviewItem[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [activeReview, setActiveReview] = useState<ReviewItem | null>(null)
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null)

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
    dragFree: false,
    slidesToScroll: 1,
  })

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.reviews) && d.reviews.length > 0) {
          setApprovedReviews(d.reviews)
        }
      })
      .catch(() => {})
  }, [])

  const testimonials: ReviewItem[] = [...approvedReviews, ...STATIC_TESTIMONIALS]

  const syncSelected = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    syncSelected()
    emblaApi.on("select", syncSelected)
    emblaApi.on("reInit", syncSelected)
    return () => {
      emblaApi.off("select", syncSelected)
      emblaApi.off("reInit", syncSelected)
    }
  }, [emblaApi, syncSelected])

  useEffect(() => {
    emblaApi?.reInit()
  }, [emblaApi, testimonials.length])

  useEffect(() => {
    if (!emblaApi || isPaused || activeReview) return
    const timer = setInterval(() => {
      emblaApi.scrollNext()
    }, 4500)
    return () => clearInterval(timer)
  }, [emblaApi, isPaused, activeReview])

  useEffect(() => {
    if (!activeReview) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveReview(null)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeReview])

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleCardClick = (
    e: React.MouseEvent<HTMLDivElement>,
    review: ReviewItem,
    isTruncated: boolean
  ) => {
    if (!isTruncated) return
    const start = pointerStartRef.current
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 8) {
      return
    }
    setActiveReview(review)
  }

  return (
    <section
      id="testimonials"
      className="py-10 md:py-16 bg-gradient-to-br from-gray-50 to-blue-50/70 scroll-mt-16 overflow-x-clip"
    >
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
          <div>
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900">Отзывы наших клиентов</h2>
            <p className="text-sm md:text-base text-gray-600 mt-1.5">
              Более 100 довольных клиентов доверяют нам хранение своих шин
            </p>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-4">
            <div className="flex flex-col md:items-end">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-gray-900 text-base tabular-nums">5,0 из 5</span>
              </div>
              <span className="text-xs text-gray-500">Авито и проверенные клиенты</span>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                aria-label="Предыдущий отзыв"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 shadow-sm hover:shadow hover:border-blue-300 text-gray-700 hover:text-blue-600 flex items-center justify-center transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                aria-label="Следующий отзыв"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 shadow-sm hover:shadow hover:border-blue-300 text-gray-700 hover:text-blue-600 flex items-center justify-center transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Embla Horizontal Carousel (floating individual cards) */}
        <div
          ref={emblaRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          className="overflow-hidden -mx-4 px-4 sm:mx-0 sm:px-0 py-3 -my-3 cursor-grab active:cursor-grabbing"
        >
          <div className="flex -ml-3 sm:-ml-4">
            {testimonials.map((testimonial, index) => {
              const { preview, isTruncated } = getTruncatedText(testimonial.text)
              return (
                <div
                  key={`${testimonial.name}-${index}`}
                  className="flex-[0_0_auto] pl-3 sm:pl-4 w-[290px] sm:w-[356px] lg:w-[376px]"
                >
                  <div
                    onPointerDown={handleCardPointerDown}
                    onClick={(e) => handleCardClick(e, testimonial, isTruncated)}
                    className={`h-[252px] sm:h-[264px] bg-white rounded-[20px] p-5 sm:p-6 border border-gray-200/80 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col select-none ${
                      isTruncated ? "cursor-pointer" : ""
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-center gap-3 mb-3">
                      <ReviewAvatar name={testimonial.name} avatar={testimonial.avatar} />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-gray-900 text-sm sm:text-[15px] leading-tight truncate">
                          {testimonial.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate mt-0.5">
                          {testimonial.role}
                        </div>
                      </div>
                      <ReviewSourceBadge source={testimonial.source} />
                    </div>

                    {/* Stars Row */}
                    <div className="mb-2.5">
                      <ReviewStars rating={testimonial.rating} />
                    </div>

                    {/* Review Body */}
                    <p className="text-gray-700 text-sm leading-relaxed flex-1 overflow-hidden text-left">
                      {preview}
                    </p>

                    {isTruncated && (
                      <div className="mt-2 pt-1 text-xs font-medium text-blue-600/90">
                        Нажмите, чтобы прочитать целиком
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-5">
          {testimonials.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Перейти к отзыву ${index + 1}`}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                index === selectedIndex
                  ? "w-5 bg-blue-600"
                  : "w-1.5 bg-gray-300 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>

        {/* Mobile swipe hint */}
        <div className="sm:hidden text-center mt-2.5">
          <p className="text-xs text-gray-500">Листайте карточки свайпом ← →</p>
        </div>

        {/* Yandex Maps Reviews Widget */}
        <YandexReviewsWidget />
      </div>

      {/* Full-Review Modal Popup */}
      {activeReview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Отзыв от ${activeReview.name}`}
          onClick={() => setActiveReview(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 relative max-h-[85vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setActiveReview(null)}
              aria-label="Закрыть"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pr-10 mb-4">
              <ReviewAvatar name={activeReview.name} avatar={activeReview.avatar} />
              <div className="min-w-0">
                <div className="font-bold text-gray-900 text-base leading-tight">
                  {activeReview.name}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">{activeReview.role}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <ReviewStars rating={activeReview.rating} />
              <ReviewSourceBadge source={activeReview.source} />
            </div>

            <p className="text-gray-800 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {activeReview.text}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
