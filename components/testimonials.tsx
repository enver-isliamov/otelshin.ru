"use client"

import { useState, useEffect } from "react"
import { Star, ChevronLeft, ChevronRight } from "lucide-react"
import YandexReviewsWidget from "@/components/yandex-reviews-widget"

function AvitoLogo({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7.5" cy="7.5" r="5" fill="#965EEB" />
      <circle cx="17.5" cy="6.5" r="3" fill="#00AAFF" />
      <circle cx="7" cy="17.5" r="3.5" fill="#04E061" />
      <circle cx="16.5" cy="16.5" r="5.5" fill="#FF4053" />
    </svg>
  )
}

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [approvedReviews, setApprovedReviews] = useState<
    Array<{ name: string; text: string; rating: number; avatar: string; role: string; source?: string }>
  >([])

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

  const staticTestimonials = [
    {
      name: "Денис Грошев",
      text: "Чёткий сервис! Нужно было где-то хранить шины после переезда в Симферополь. Нашел это объявление, быстро договорились по условиям. Энвер подъехал по адресу, на месте заключили договор, отдал шины. По окончании срока договора забрал шины в целости и сохранности. Рекомендую!",
      rating: 5,
      avatar: "https://10.img.avito.st/image/1/1.RBbXFLax_v8F01h3x35d_2G14vUF0-r9.zQkFmKZz6nKnAbk9TZ8NMct33L5tReInhWF0ZJCo0cQ?cqp=2.pGdjs5fBvl5-fB-fm84xxYDAkt8GM2Wgr1fOyxua9Q==?height=40&width=40",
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
      avatar: "https://70.img.avito.st/image/1/1.gpsQk7axOHLCVJKZd9nxcaYyJHjCVCxw.ORqlS9PUqGmsJpWKD5cnz4BJbKa8S7mAVa7VHyYmePM?height=40&width=40",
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
      avatar: "https://00.img.avito.st/image/1/1.dE2fXLayzqRNmwgssyj7piv30sJN_9o.uKUtOcjCXxy-pLx3wDyGeeRDXqLb5quu21GbATLzT_o?cqp=2.pGdjs5fBvl5-fB-fm84xxYDAkt8GM2Wgr1fOyxua9Q==",
      role: "Владелец Volkswagen Passat",
    },
    {
      name: "Максим",
      text: "Договорились с представителем о времени и месте , приехал забрал отвёз резину, после сообщил о приеме и недостатков.Оставил на хранение по заявленному сроку и цене. Спасибо.",
      rating: 5,
      avatar: "https://80.img.avito.st/image/1/1.7v15X7axVBSrmKa6ZkyFFM_-SB6rmEAW.U5VcMT4A3bNQxdB2IwQm7Bf_i7dGogLq04AI16-XDGw",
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
      avatar: "https://90.img.avito.st/image/1/1.0VOMvbaya7peeucc8IYkuDgWd9xeHn8.KzCZqR2y9IgrbB_PtKfQmto4iu_jEVluTyikBhWU5_Y",
      role: "Владелец Volkswagen Polo",
    },

    {
      name: "Мустафа",
      text: "Все прозрачно и комфортно. Как мне раньше не приходило в голову, что можно хранить резину не в квартире)) Приятно иметь дело с таким специалистом! 🙏",
      rating: 5,
      avatar: "https://60.img.avito.st/image/1/1.OVo1Ybayg7Pnpl9aUlvbsYHKn9Xnwpc.vBtDmEmCYbNTAjZJI_LE6_Ur_HtAwA5_SQPmN__lBaU",
      role: "Владелец Volkswagen Polo",
    },
     {
      name: "Сергей",
      text: "Приехали вовремя, все как договаривались по телефону. Мне сильно мешали колеса на лоджии. Рад, что быстро все прошло и в моем городе можно так хранить. Через год отзыв дополню, но пока исключительно положительные впечатления. Спасибо.",
      rating: 5,
      avatar: "https://40.img.avito.st/image/1/1.Tgd3urax9O6lfUYebsh_7cEb6OSlfeDs.q6JwuALwnhVUZ6EQI0JRzfNmZSLy2HE0U6lUs6YumlA?height=40&width=40",
      role: "Владелец Mercedes C-Class",
    },
    {
      name: "Лени",
      text: "Очень удобно, что сами приезжают забрать, для девочек очень удобная услуга) и есть договор.",
      rating: 5,
      avatar: "https://60.img.avito.st/image/1/1.XYFatbax52iIcnOUSYw2a-wU-2KIcvNq.p_XpMThC94NA8K5nx3lwrVyORcVN02arZiNstoFfhiw?height=40&width=40",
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

  const testimonials = [...approvedReviews, ...staticTestimonials]

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      nextSlide()
    }, 4000)

    return () => clearInterval(interval)
  }, [currentIndex, isAutoPlaying])

  const handleMouseEnter = () => setIsAutoPlaying(false)
  const handleMouseLeave = () => setIsAutoPlaying(true)

  return (
    <section className="py-10 md:py-16 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4">Отзывы наших клиентов</h2>
          <p className="text-base md:text-xl text-gray-600 max-w-2xl mx-auto">
            Более 100 довольных клиентов доверяют нам хранение своих шин
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto rounded-full mt-4"></div>
        </div>

        <div className="relative max-w-4xl mx-auto" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          {/* Main carousel container */}
          <div className="overflow-hidden rounded-2xl shadow-xl">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="w-full flex-shrink-0">
                  <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 mx-2 shadow-lg hover:shadow-xl transition-all duration-300">
                    {/* Rating stars + Source badge */}
                    <div className="flex flex-wrap items-center justify-center gap-2.5 mb-4">
                      <div className="flex items-center">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 md:w-5 md:h-5 text-yellow-400 fill-current mr-0.5" />
                        ))}
                      </div>

                      {(testimonial as any).source === "site" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
                          <span>Клиент ОТЕЛЬШИН</span>
                        </span>
                      ) : (
                        <a
                          href="https://www.avito.ru/user/f5333f68f84b96684bfae47e7d8f63e3/profile?src=sharing"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full transition-colors"
                          title="Оригинал отзыва в профиле на Авито"
                        >
                          <AvitoLogo className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>Отзыв с Авито</span>
                        </a>
                      )}
                    </div>

                    {/* Quote */}
                    <div className="text-center mb-6">
                      <p className="text-gray-700 text-sm md:text-base leading-relaxed italic font-medium">
                        "{testimonial.text}"
                      </p>
                    </div>

                    {/* Author info */}
                    <div className="flex items-center justify-center border-t border-gray-100 pt-4">
                      <img
                        src={testimonial.avatar || "/placeholder.svg"}
                        alt={testimonial.name}
                        className="w-10 h-10 md:w-12 md:h-12 rounded-full mr-4 border-2 border-blue-100 shadow-md"
                      />
                      <div className="text-center md:text-left">
                        <div className="font-bold text-gray-900 text-sm md:text-base">{testimonial.name}</div>
                        <div className="text-xs md:text-sm text-blue-600 font-medium">{testimonial.role}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-3 bg-white rounded-full p-1.5 md:p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 z-10"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-3 bg-white rounded-full p-1.5 md:p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 z-10"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
          </button>

          {/* Dots indicator */}
          <div className="flex justify-center mt-4 space-x-1.5">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                  index === currentIndex ? "bg-blue-600 scale-125" : "bg-gray-300 hover:bg-gray-400"
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>

          {/* Progress bar */}
          <div className="mt-3 w-full bg-gray-200 rounded-full h-0.5 overflow-hidden">
            <div
              className="bg-blue-600 h-0.5 rounded-full transition-all duration-100 ease-linear"
              style={{
                width: isAutoPlaying ? "100%" : "0%",
                animation: isAutoPlaying ? "progress 4s linear infinite" : "none",
              }}
            />
          </div>
        </div>

        {/* Mobile swipe hint */}
        <div className="md:hidden text-center mt-3">
          <p className="text-xs text-gray-500">Свайпните для просмотра других отзывов</p>
        </div>

        {/* Yandex Maps Reviews Widget */}
        <YandexReviewsWidget />
      </div>

      <style jsx>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </section>
  )
}
