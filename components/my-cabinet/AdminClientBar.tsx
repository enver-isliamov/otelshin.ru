"use client"

import React, { useState, useMemo } from "react"
import { Eye, Search, ChevronDown, ChevronUp, Users, Loader2 } from "lucide-react"

export interface AdminClientListItem {
  key: string
  rowId: string
  phoneLast10: string
  name: string
  carNumber: string
  status: string
  isArchived: boolean
  debt: number
  seasonsCount: number
}

interface AdminClientBarProps {
  clients: AdminClientListItem[]
  loadingList: boolean
  loadingClient: boolean
  activeClientName?: string
  activeClientPhone?: string
  defaultOpen?: boolean
  onSelectClient: (item: AdminClientListItem) => void
}

export default function AdminClientBar({
  clients,
  loadingList,
  loadingClient,
  activeClientName,
  activeClientPhone,
  defaultOpen = false,
  onSelectClient,
}: AdminClientBarProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return clients
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.carNumber.toLowerCase().includes(q) ||
        c.phoneLast10.includes(q.replace(/\D/g, "")) ||
        c.status.toLowerCase().includes(q)
    )
  }, [clients, search])

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-3xl mx-auto px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[11px] font-semibold uppercase tracking-wide shrink-0">
              <Eye className="w-3 h-3" />
              Админ
            </span>
            <span className="text-xs sm:text-sm text-slate-200 truncate">
              {activeClientName ? (
                <>
                  Просмотр: <strong className="text-white">{activeClientName}</strong>
                  {activeClientPhone ? (
                    <span className="text-slate-400 ml-1.5 hidden sm:inline">
                      ({activeClientPhone})
                    </span>
                  ) : null}
                </>
              ) : (
                "Выберите клиента для просмотра кабинета"
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors shrink-0"
          >
            {loadingClient || loadingList ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
            ) : (
              <Users className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span>Клиенты ({clients.length})</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {isOpen && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по имени, госномерам или телефону..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/60">
              {loadingList ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Загружаем список клиентов...
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Клиенты не найдены
                </div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onSelectClient(item)
                      setIsOpen(false)
                    }}
                    className="w-full px-3 py-2.5 text-left hover:bg-slate-800/80 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.isArchived ? "bg-slate-500" : "bg-emerald-400"
                          }`}
                        />
                        <span className="text-sm font-medium text-white truncate">
                          {item.name}
                        </span>
                        {item.carNumber && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono shrink-0">
                            {item.carNumber}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 pl-4">
                        {item.phoneLast10 ? `+7${item.phoneLast10}` : "без телефона"} •{" "}
                        {item.seasonsCount} сез.
                        {item.debt > 0 ? (
                          <span className="text-rose-400 ml-1.5">• долг {item.debt} ₽</span>
                        ) : null}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                        item.isArchived
                          ? "bg-slate-800 text-slate-400"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {item.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
