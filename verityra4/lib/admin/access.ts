import {
  getCurrentUser,
  requireAdmin,
  resolvePersistedAdminActor,
} from "@/lib/auth-guard"
import { redirect } from "next/navigation"

export async function authorizeAdminPage(path = "/admin") {
  const session = await requireAdmin(path)
  const result = await resolvePersistedAdminActor(session)
  if (!result.success) redirect("/unauthorized")
  return result.user
}

export async function adminActionDenied() {
  try {
    const session = await getCurrentUser()
    if (session && (await resolvePersistedAdminActor(session)).success)
      return null
    return {
      success: false as const,
      error: "An active administrator account is required.",
    }
  } catch {
    return {
      success: false as const,
      error:
        "Cannot verify administrator access. Check the database connection.",
    }
  }
}
