import type { ReactNode } from "react"
import { requireAdmin } from "@/lib/auth-guard"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin("/admin")
  return children
}
