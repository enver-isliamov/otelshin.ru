"use client"

import { MessengerButtonsFull } from "@/components/messenger-buttons"

export default function AboutCTA() {
  const message = "Здравствуйте! Хочу узнать подробнее о хранении шин в OtelShin."

  return (
    <div className="bg-gradient-to-br from-white to-blue-50/80 border border-blue-100/80 shadow-sm rounded-2xl p-6 sm:p-10 lg:p-12 text-center">
      <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">
        Остались вопросы или нужно забрать шины уже сегодня?
      </h2>
      <p className="text-sm sm:text-base lg:text-lg text-gray-600 mb-7 max-w-2xl mx-auto leading-relaxed">
        Напишите в удобный мессенджер или позвоните — лично отвечу на вопросы, подскажу тариф под ваш
        радиус и согласуем удобное время бесплатного выезда по Симферополю.
      </p>
      <div className="max-w-sm mx-auto">
        <MessengerButtonsFull message={message} location="about_cta" />
      </div>
    </div>
  )
}
