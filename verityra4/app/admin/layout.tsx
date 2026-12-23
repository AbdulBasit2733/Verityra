import { cookies } from "next/headers"
import { requireAdmin } from "@/lib/auth-guard"
import { AdminShell } from "@/components/admin/admin-shell"
import "../workspace.css"
import "./admin.css"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireAdmin("/admin")
  const saved = (await cookies()).get("admin_sidebar")?.value
  return (
    <AdminShell
      name={user.name || "Administrator"}
      email={user.email || ""}
      preference={saved === undefined ? undefined : saved === "true"}
    >
      {children}
    </AdminShell>
  )
}
