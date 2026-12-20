import { getAdminProfileAction } from "@/actions/auth-actions"
import { authorizeAdminPage } from "@/lib/admin/access"
import { Profile } from "@/components/admin/profile/profile"
export default async function Page() {
  await authorizeAdminPage("/admin/profile")
  const result = await getAdminProfileAction()
  if (!result.success || !result.data) throw Error("Profile unavailable")
  return <Profile data={result.data} />
}
