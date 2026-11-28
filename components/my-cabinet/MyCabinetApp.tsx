"use client"

import React, { useState, useEffect } from "react"
import type { PublicClientCard, PublicHistoryItem } from "@/lib/my-cabinet"
import LoginLanding from "./LoginLanding"
import ClientDashboard from "./ClientDashboard"

const STORAGE_KEY = "my_otelshin_auth_phone"

export default function MyCabinetApp() {
  const [authStatus, setAuthStatus] = useState<"pending" | "unauthorized" | "authorized">("pending")
  const [clientData, setClientData] = useState<PublicClientCard | null>(null)
  const [historyData, setHistoryData] = useState<PublicHistoryItem[]>([])

  useEffect(() => {
    const checkSavedAuth = async () => {
      try {
        const savedPhone = localStorage.getItem(STORAGE_KEY)
        if (!savedPhone) {
          setAuthStatus("unauthorized")
          return
        }

        const res = await fetch("/api/my/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: savedPhone }),
        })
        const data = await res.json()

        if (res.ok && data.found && data.activeOrder) {
          setClientData(data.activeOrder)
          setHistoryData(data.historyOrders || [])
          setAuthStatus("authorized")
        } else {
          localStorage.removeItem(STORAGE_KEY)
          setAuthStatus("unauthorized")
        }
      } catch {
        setAuthStatus("unauthorized")
      }
    }

    checkSavedAuth()
  }, [])

  const handleAuthorize = async (phone: string): Promise<{ found: boolean }> => {
    const res = await fetch("/api/my/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    })
    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.error || "Ошибка при проверке номера")
    }

    if (data.found && data.activeOrder) {
      localStorage.setItem(STORAGE_KEY, phone)
      setClientData(data.activeOrder)
      setHistoryData(data.historyOrders || [])
      setAuthStatus("authorized")
      return { found: true }
    }

    return { found: false }
  }

  const handleSubmitLead = async (phone: string) => {
    const res = await fetch("/api/my/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    })
    const data = await res.json()

    if (!res.ok || !data.success) {
      throw new Error(data.error || "Не удалось отправить заявку")
    }

    if (data.activeOrder) {
      localStorage.setItem(STORAGE_KEY, phone)
      setClientData(data.activeOrder)
      setHistoryData([])
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setClientData(null)
    setHistoryData([])
    setAuthStatus("unauthorized")
  }

  if (authStatus === "pending") {
    return (
      <div className="min-h-screen bg-[#f0f2f5] flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-[#007bff] rounded-full animate-spin mb-3" />
        <p className="text-sm font-medium text-[#606770]">Загрузка личного кабинета...</p>
      </div>
    )
  }

  if (authStatus === "authorized" && clientData) {
    return (
      <ClientDashboard
        client={clientData}
        history={historyData}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <LoginLanding
      onAuthorize={handleAuthorize}
      onSubmitLead={handleSubmitLead}
    />
  )
}
