"use client"

import React, { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import Header from "@/components/header"
import Footer from "@/components/footer"
import MobileBottomNav from "@/components/mobile-bottom-nav"

export default function SiteShell({
  children,
  initialIsCabinet = false,
}: {
  children: React.ReactNode
  initialIsCabinet?: boolean
}) {
  const pathname = usePathname()
  const [isMyHost, setIsMyHost] = useState(initialIsCabinet)

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hostname.startsWith("my.")) {
      setIsMyHost(true)
    }
  }, [])

  const isCabinet = initialIsCabinet || isMyHost || pathname?.startsWith("/my")

  if (isCabinet) {
    return <main className="min-h-screen bg-[#f0f2f5] text-[#1c1e21]">{children}</main>
  }

  return (
    <div className="pb-16 md:pb-0">
      <Header />
      <main>{children}</main>
      <div className="hidden md:block">
        <Footer />
      </div>
      <MobileBottomNav />
    </div>
  )
}
