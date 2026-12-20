import type { ReactNode } from "react"
import { requireStudent } from "@/lib/auth-guard"

export default async function StudentLayout({ children }: { children: ReactNode }) {
  await requireStudent("/student/dashboard")
  return children
}
