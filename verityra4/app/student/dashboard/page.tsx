import { requireStudent } from "@/lib/auth-guard"
import { loadStudentTests } from "@/lib/student-tests-data"
import { loadStudentResults } from "@/lib/student-evaluations-data"
import { StudentDashboardClient } from "@/components/student/dashboard/student-dashboard-client"
export const dynamic = "force-dynamic"

async function loadDashboard(userId: string) {
  const [tests, results] = await Promise.all([
    loadStudentTests(userId),
    loadStudentResults(userId),
  ])
  return { tests, results, asOf: Date.now() }
}

export default async function StudentDashboardPage() {
  const user = await requireStudent("/student/dashboard")
  const snapshot = await loadDashboard(user.id)
  return (
    <StudentDashboardClient
      firstName={user.name?.trim().split(/\s+/)[0]}
      {...snapshot}
    />
  )
}
