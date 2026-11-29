"use client"

import React, { useState, useEffect, useCallback } from "react"
import type { PublicClientCard, PublicHistoryItem } from "@/lib/my-cabinet"
import LoginLanding from "./LoginLanding"
import ClientDashboard from "./ClientDashboard"
import AdminClientBar, { type AdminClientListItem } from "./AdminClientBar"
import { reachGoal, GOAL_LK_LEAD } from "@/lib/analytics"

export default function MyCabinetApp() {
  const [authStatus, setAuthStatus] = useState<"pending" | "unauthorized" | "authorized">("pending")
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminClients, setAdminClients] = useState<AdminClientListItem[]>([])
  const [loadingAdminList, setLoadingAdminList] = useState(false)
  const [loadingAdminClient, setLoadingAdminClient] = useState(false)
  const [clientData, setClientData] = useState<PublicClientCard | null>(null)
  const [historyData, setHistoryData] = useState<PublicHistoryItem[]>([])
  const [initialError, setInitialError] = useState<string>("")

  const handleSelectAdminClient = useCallback(async (item: AdminClientListItem) => {
    setLoadingAdminClient(true)
    try {
      const qs = item.phoneLast10
        ? `phone=${encodeURIComponent(item.phoneLast10)}`
        : `rowId=${encodeURIComponent(item.rowId)}`
      const res = await fetch(`/api/my/admin/clients?${qs}`, { cache: "no-store" })
      const data = await res.json()
      if (res.ok && data.activeOrder) {
        setClientData(data.activeOrder)
        setHistoryData(data.historyOrders || [])
      }
    } catch {
      // ignore
    } finally {
      setLoadingAdminClient(false)
    }
  }, [])

  const loadAdminClients = useCallback(
    async (autoPickFirst: boolean) => {
      setLoadingAdminList(true)
      try {
        const res = await fetch("/api/my/admin/clients", { cache: "no-store" })
        const data = await res.json()
        if (res.ok && Array.isArray(data.clients)) {
          setAdminClients(data.clients)
          if (autoPickFirst && data.clients.length > 0) {
            await handleSelectAdminClient(data.clients[0])
          }
        }
      } catch {
        // ignore
      } finally {
        setLoadingAdminList(false)
      }
    },
    [handleSelectAdminClient]
  )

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

        if (meRes.ok && meData.authenticated && (meData.activeOrder || meData.isAdmin)) {
          const adminFlag = Boolean(meData.isAdmin)
          setIsAdmin(adminFlag)
          setClientData(meData.activeOrder || null)
          setHistoryData(meData.historyOrders || [])
          setAuthStatus("authorized")
          if (adminFlag) {
            loadAdminClients(!meData.activeOrder)
          }
        } else {
          setAuthStatus("unauthorized")
        }
      } catch {
        setAuthStatus("unauthorized")
      }
    }

    initAuth()
  }, [loadAdminClients])

  const handleAuthorizedSuccess = (
    activeOrder: PublicClientCard | null,
    historyOrders: PublicHistoryItem[],
    adminFlag = false
  ) => {
    setIsAdmin(adminFlag)
    setClientData(activeOrder)
    setHistoryData(historyOrders || [])
    setAuthStatus("authorized")
    if (adminFlag) {
      loadAdminClients(!activeOrder)
    }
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

    reachGoal(GOAL_LK_LEAD, { source: "my_cabinet" })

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
    setIsAdmin(false)
    setAdminClients([])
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

  if (authStatus === "authorized" && (clientData || isAdmin)) {
    return (
      <>
        {isAdmin && (
          <AdminClientBar
            clients={adminClients}
            loadingList={loadingAdminList}
            loadingClient={loadingAdminClient}
            activeClientName={clientData?.name}
            activeClientPhone={clientData?.phone}
            defaultOpen={!clientData}
            onSelectClient={handleSelectAdminClient}
          />
        )}
        {clientData ? (
          <ClientDashboard
            key={`${clientData.phone}-${clientData.contract}`}
            client={clientData}
            history={historyData}
            onLogout={handleLogout}
          />
        ) : (
          <div className="min-h-screen bg-[#f0f2f5] flex flex-col items-center justify-center p-4 text-center">
            <p className="text-sm text-[#606770]">
              {loadingAdminList || loadingAdminClient
                ? "Загружаем список клиентов..."
                : "Выберите клиента в панели администратора выше."}
            </p>
          </div>
        )}
      </>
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
