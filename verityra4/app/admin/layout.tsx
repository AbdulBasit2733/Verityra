import { authorizeAdminPage } from "@/lib/admin/access"
import { Frame } from "@/components/admin/shared/frame"
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await authorizeAdminPage()
  return <Frame name={user.name || "Admin"}>{children}</Frame>
}
