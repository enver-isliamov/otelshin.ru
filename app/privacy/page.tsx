import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Политика конфиденциальности — OtelShin",
  description:
    "Политика в отношении обработки персональных данных и конфиденциальности сервиса сезонного хранения шин OtelShin (Ислямов Э. Я., г. Симферополь).",
  alternates: {
    canonical: "https://www.otelshin.ru/privacy",
  },
}

export default function PrivacyPage() {
  return (
    <div className="py-10 lg:py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <article className="max-w-3xl mx-auto bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8 lg:p-10 space-y-6">
          <header className="pb-5 border-b border-gray-100">
            <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-3">
              Редакция от 2026 г.
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
              Политика конфиденциальности и обработки персональных данных
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-2">
              Сервис сезонного хранения шин OtelShin • https://www.otelshin.ru • https://my.otelshin.ru
            </p>
          </header>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">1. Общие положения</h2>
            <p>
              1.1. Настоящая Политика конфиденциальности разработана в соответствии с Федеральным
              законом от 27.07.2006 № 152-ФЗ «О персональных данных» и определяет порядок обработки и
              меры по обеспечению безопасности персональных данных, принимаемые физическим лицом —
              плательщиком налога на профессиональный доход (самозанятым) Ислямовым Э. Я.,
              действующим под коммерческим обозначением OtelShin (далее — «Оператор»).
            </p>
            <p>
              1.2. Настоящая Политика применяется ко всей информации, которую Оператор может получить
              о пользователях при использовании основного сайта{" "}
              <a href="https://www.otelshin.ru" className="text-blue-600 hover:underline">
                https://www.otelshin.ru
              </a>
              , личного кабинета клиента{" "}
              <a href="https://my.otelshin.ru" className="text-blue-600 hover:underline">
                https://my.otelshin.ru
              </a>{" "}
              и официального Telegram-бота <strong>@OtelshinBot</strong>.
            </p>
            <p>
              1.3. Использование указанных ресурсов, оформление заявок, вход в личный кабинет или
              отправка отзывов означает безоговорочное согласие пользователя с настоящей Политикой.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              2. Какие персональные данные обрабатываются
            </h2>
            <p>Оператор обрабатывает исключительно те данные, которые необходимы для оказания услуг хранения:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>имя, фамилия и отчество (при указании);</li>
              <li>номер контактного телефона;</li>
              <li>адрес вывоза и доставки колёс в г. Симферополе;</li>
              <li>государственный регистрационный номер автомобиля (для идентификации комплекта);</li>
              <li>характеристики комплекта шин и дисков, DOT-код, номер и условия договора хранения;</li>
              <li>идентификатор пользователя Telegram (Chat ID) при авторизации или привязке бота;</li>
              <li>текст, оценка и имя автора при публикации отзыва на сайте;</li>
              <li>
                обезличенные технические данные: файлы cookie, IP-адрес, сведения о браузере и
                устройстве, собираемые системой веб-аналитики Яндекс.Метрика (счётчик № 97808515).
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              3. Цели обработки персональных данных
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>обработка входящих заявок, обратная связь и согласование времени выезда курьера;</li>
              <li>заключение, исполнение, продление и прекращение договора хранения (публичной оферты);</li>
              <li>идентификация клиента при приёмке и выдаче комплекта шин;</li>
              <li>предоставление доступа в личный кабинет и направление уведомлений о сроках хранения;</li>
              <li>публикация отзывов о качестве сервиса после модерации и расчёт Индекса доверия;</li>
              <li>улучшение работы сайта, устранение технических сбоев и анализ посещаемости.</li>
            </ul>
          </section>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              4. Правовые основания обработки
            </h2>
            <p>
              Правовыми основаниями обработки данных являются Федеральный закон № 152-ФЗ «О
              персональных данных», Гражданский кодекс РФ (включая ст. 437–438 ГК РФ об акцепте
              публичной оферты) и согласие пользователя на обработку персональных данных.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              5. Порядок хранения, защиты и передачи данных третьим лицам
            </h2>
            <p>
              5.1. Передача данных между браузером пользователя и сервером осуществляется по
              защищённому протоколу HTTPS. Доступ к базе заказов и личному кабинету разграничен
              криптографически подписанными HttpOnly-сессиями и одноразовым подтверждением номера.
            </p>
            <p>
              5.2. Персональные данные не продаются и не передаются третьим лицам для рекламного
              спама. Передача допускается только в объёме, технически необходимом для работы
              сервиса (облачный хостинг, защищённая база данных, мессенджер-уведомления Telegram,
              веб-аналитика Яндекс.Метрика), либо по законному требованию государственных органов РФ.
            </p>
            <p>
              5.3. Срок хранения персональных данных определяется периодом действия договора
              хранения и последующего учёта клиентской истории, но не дольше достижения целей
              обработки либо момента отзыва согласия пользователем.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              6. Использование файлов Cookie и Яндекс.Метрики
            </h2>
            <p>
              6.1. Сайт и личный кабинет используют технические файлы cookie (для поддержания
              авторизованной сессии в личном кабинете), а также аналитические cookie сервиса
              Яндекс.Метрика для оценки удобства интерфейса и посещаемости.
            </p>
            <p>
              6.2. Пользователь может в любой момент ограничить или отключить сохранение файлов
              cookie в настройках своего браузера (при этом автоматический вход в личный кабинет
              может потребовать повторного подтверждения).
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              7. Права пользователя и порядок отзыва согласия
            </h2>
            <p>
              Пользователь вправе запросить сведения о своих обрабатываемых персональных данных,
              потребовать их уточнения, блокирования или полного удаления (при отсутствии
              действующих обязательств по активному хранению шин). Запрос направляется Оператору по
              электронной почте{" "}
              <a href="mailto:enver@isliamov.ru" className="text-blue-600 hover:underline">
                enver@isliamov.ru
              </a>{" "}
              либо по телефону{" "}
              <a href="tel:+79790662089" className="text-blue-600 hover:underline">
                +7 (979) 066-20-89
              </a>
              . Оператор рассматривает обращение и прекращает обработку в срок не более 10 рабочих
              дней в соответствии со ст. 21 152-ФЗ.
            </p>
          </section>

          <section className="space-y-1.5 text-sm text-gray-700 bg-gray-50 rounded-xl p-4 border border-gray-100">
            <h2 className="text-base font-bold text-gray-900 mb-2">8. Реквизиты Оператора</h2>
            <p>
              <strong>Оператор:</strong> Ислямов Э. Я. (самозанятый — плательщик НПД)
            </p>
            <p>
              <strong>Сервис:</strong> OtelShin, г. Симферополь, Республика Крым
            </p>
            <p>
              <strong>Телефон:</strong> +7 (979) 066-20-89
            </p>
            <p>
              <strong>E-mail:</strong>{" "}
              <a href="mailto:enver@isliamov.ru" className="text-blue-600 hover:underline">
                enver@isliamov.ru
              </a>
            </p>
          </section>

          <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/personal-data" className="text-blue-600 hover:underline">
              Обработка персональных данных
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
