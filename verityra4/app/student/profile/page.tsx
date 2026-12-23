import { requireStudent } from "@/lib/auth-guard"
import { getStudentProfileAction } from "@/actions/auth-actions"
import { StudentProfileClient } from "@/components/student/profile/student-profile-client"

export const dynamic = "force-dynamic"

export default async function StudentProfilePage() {
  await requireStudent("/student/profile")
  const profileResult = await getStudentProfileAction()

  if (!profileResult.success || !profileResult.data)
    throw new Error("Profile unavailable")
  const initialData = profileResult.data
  return <StudentProfileClient initialData={initialData} />
}
