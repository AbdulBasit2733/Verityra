"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

import { Footer } from "@/components/common/footer"
import { Navbar } from "@/components/common/navbar"
import { PublicPageMotion } from "@/components/common/public-page-motion"

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const accountRoutes = [
    "/signin",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/unauthorized",
    "/suspended",
  ]
  const standalonePrefixes = [
    ...accountRoutes,
    "/admin",
    "/student",
    "/dashboard",
    "/api",
  ]
  const hasPublicChrome = !standalonePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  const account = accountRoutes.includes(pathname)
  if (!hasPublicChrome && !account) return children
  return (
    <div
      data-theme="future-scholar"
      data-page={account ? "account" : "public"}
      className="min-h-dvh bg-background text-foreground"
    >
      {hasPublicChrome ? (
        <>
          <span
            id="public-top"
            aria-hidden
            className="pointer-events-none absolute top-0 h-1 w-px"
          />
          <a tabIndex={0} href="#public-content" className="public-skip">
            Skip to content
          </a>
          <Navbar />
          <PublicPageMotion key={pathname}>{children}</PublicPageMotion>
          <Footer />
        </>
      ) : (
        children
      )}
    </div>
  )
}
