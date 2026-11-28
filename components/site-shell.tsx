"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import Header from "@/components/header"
import Footer from "@/components/footer"
import MobileBottomNav from "@/components/mobile-bottom-nav"

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isCabinet = pathname?.startsWith("/my")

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
