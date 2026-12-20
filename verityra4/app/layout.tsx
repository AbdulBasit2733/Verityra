import type { ReactNode } from "react"
import { BRAND_CONFIG } from "@/lib/brand"

export const metadata = {
  title: BRAND_CONFIG.title,
  description: BRAND_CONFIG.description,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
