import { requireStudent } from "@/lib/auth-guard"
import { loadStudentResults } from "@/lib/student-evaluations-data"
import { StudentEvaluationsClient } from "@/components/student/evaluations/student-evaluations-client"
export const dynamic = "force-dynamic"
export default async function Page() {
  const user = await requireStudent("/student/evaluations")
  return (
    <StudentEvaluationsClient evaluations={await loadStudentResults(user.id)} />
  )
}
