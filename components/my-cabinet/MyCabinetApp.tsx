"use client"

import React, { useState, useEffect } from "react"
import type { PublicClientCard, PublicHistoryItem } from "@/lib/my-cabinet"
import LoginLanding from "./LoginLanding"
import ClientDashboard from "./ClientDashboard"

export default function MyCabinetApp() {
  const [authStatus, setAuthStatus] = useState<"pending" | "unauthorized" | "authorized">("pending")
  const [clientData, setClientData] = useState<PublicClientCard | null>(null)
  const [historyData, setHistoryData] = useState<PublicHistoryItem[]>([])
  const [initialError, setInitialError] = useState<string>("")

  useEffect(() => {
    const initAuth = async () => {
      try {
        // 1. Check Magic Link ?k=<token>
        const urlParams = new URLSearchParams(window.location.search)
        const magicToken = urlParams.get("k")
        if (magicToken) {
          const res = await fetch("/api/my/magic", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: magicToken }),
          })
          const data = await res.json()
          // Clean token from address bar
          window.history.replaceState({}, "", window.location.pathname)

          if (res.ok && data.success && data.activeOrder) {
            setClientData(data.activeOrder)
            setHistoryData(data.historyOrders || [])
            setAuthStatus("authorized")
            return
          } else {
            setInitialError(data.error || "Персональная ссылка недействительна или устарела.")
          }
        }

        // 2. Check existing HttpOnly cookie session
        const meRes = await fetch("/api/my/me", { cache: "no-store" })
        const meData = await meRes.json()

        if (meRes.ok && meData.authenticated && meData.activeOrder) {
          setClientData(meData.activeOrder)
          setHistoryData(meData.historyOrders || [])
          setAuthStatus("authorized")
        } else {
          setAuthStatus("unauthorized")
        }
      } catch {
        setAuthStatus("unauthorized")
      }
    }

    initAuth()
  }, [])

  const handleAuthorizedSuccess = (
    activeOrder: PublicClientCard,
    historyOrders: PublicHistoryItem[]
  ) => {
    setClientData(activeOrder)
    setHistoryData(historyOrders || [])
    setAuthStatus("authorized")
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
      setClientData(data.activeOrder)
      setHistoryData([])
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/my/logout", { method: "POST" })
    } catch {
      // ignore
    }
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
      initialError={initialError}
      onAuthorized={handleAuthorizedSuccess}
      onSubmitLead={handleSubmitLead}
    />
  )
}
