import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Согласие на обработку персональных данных — OtelShin",
  description:
    "Согласие пользователя сайта и личного кабинета OtelShin на обработку персональных данных в соответствии с 152-ФЗ.",
  alternates: {
    canonical: "https://www.otelshin.ru/personal-data",
  },
}

export default function PersonalDataPage() {
  return (
    <div className="py-10 lg:py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <article className="max-w-3xl mx-auto bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8 lg:p-10 space-y-5 text-sm text-gray-700 leading-relaxed">
          <header className="pb-5 border-b border-gray-100">
            <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-3">
              Редакция от 2026 г. • 152-ФЗ
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
              Согласие на обработку персональных данных
            </h1>
          </header>

          <p>
            Нажимая кнопки «Оформить заявку», «Отправить заявку», «Оставить заявку на хранение»,
            «Отправить на модерацию», «Войти через Telegram» либо передавая данные через формы на
            сайте{" "}
            <a href="https://www.otelshin.ru" className="text-blue-600 hover:underline">
              https://www.otelshin.ru
            </a>{" "}
            и в Личном кабинете{" "}
            <a href="https://my.otelshin.ru" className="text-blue-600 hover:underline">
              https://my.otelshin.ru
            </a>
            , Пользователь свободно, своей волей и в своём интересе даёт конкретное,
            информированное и сознательное согласие на обработку своих персональных данных:
          </p>

          <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 space-y-1">
            <p className="font-semibold text-gray-900">Оператор персональных данных:</p>
            <p>Ислямов Э. Я. (самозанятый — плательщик налога на профессиональный доход)</p>
            <p>Коммерческое обозначение: OtelShin • г. Симферополь, Республика Крым</p>
            <p>
              Тел.:{" "}
              <a href="tel:+79790662089" className="text-blue-600 hover:underline">
                +7 (979) 066-20-89
              </a>{" "}
              • E-mail:{" "}
              <a href="mailto:enver@isliamov.ru" className="text-blue-600 hover:underline">
                enver@isliamov.ru
              </a>
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              1. Перечень персональных данных, на обработку которых даётся согласие
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>имя, фамилия, отчество (при наличии);</li>
              <li>номер контактного телефона;</li>
              <li>адрес вывоза и/или доставки колёс в г. Симферополе;</li>
              <li>государственный регистрационный номер автомобиля;</li>
              <li>сведения о шинах, дисках, сроке и стоимости хранения;</li>
              <li>идентификатор аккаунта Telegram (Chat ID) при входе через Telegram-бота;</li>
              <li>содержание и оценка отзывов, направленных через личный кабинет;</li>
              <li>файлы cookie, IP-адрес и технические сведения веб-аналитики (Яндекс.Метрика).</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              2. Перечень действий и способы обработки
            </h2>
            <p>
              Согласие даётся на совершение с персональными данными следующих действий (с
              использованием средств автоматизации или без таковых): сбор, запись, систематизация,
              накопление, хранение, уточнение (обновление, изменение), извлечение, использование,
              обезличивание, блокирование, удаление и уничтожение.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              3. Цели обработки персональных данных
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>обработка заявки и связь с Пользователем по телефону и в мессенджерах;</li>
              <li>заключение и исполнение договора сезонного хранения шин (публичной оферты);</li>
              <li>авторизация и отображение информации о заказе в Личном кабинете;</li>
              <li>направление сервисных уведомлений о статусе и окончании срока хранения;</li>
              <li>публикация одобренных отзывов и расчёт Индекса доверия клиента;</li>
              <li>аналитика посещаемости и повышение стабильности работы сервиса.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              4. Срок действия и порядок отзыва согласия
            </h2>
            <p>
              4.1. Настоящее согласие действует с момента его предоставления до достижения целей
              обработки персональных данных либо до момента его отзыва Пользователем.
            </p>
            <p>
              4.2. Согласие может быть отозвано Пользователем в любой момент путём направления
              письменного обращения в свободной форме на электронную почту Оператора{" "}
              <a href="mailto:enver@isliamov.ru" className="text-blue-600 hover:underline">
                enver@isliamov.ru
              </a>{" "}
              с темой «Отзыв согласия на обработку персональных данных». После получения отзыва
              Оператор прекращает обработку и удаляет персональные данные в срок до 10 рабочих
              дней (если иное не требуется для завершения расчётов или исполнения закона).
            </p>
          </section>

          <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/privacy" className="text-blue-600 hover:underline">
              Политика конфиденциальности
            </Link>
            <Link href="/dogovor" className="text-blue-600 hover:underline">
              Публичная оферта
            </Link>
            <Link href="/contacts" className="text-blue-600 hover:underline">
              Контакты
            </Link>
          </div>
        </article>
      </div>
    </div>
  )
}
