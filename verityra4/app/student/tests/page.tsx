import { requireStudent } from "@/lib/auth-guard"
import { loadStudentTests } from "@/lib/student-tests-data"
import { StudentRegisteredTestsClient } from "@/components/student/tests/student-registered-tests-client"
export const dynamic = "force-dynamic"
export default async function Page() {
  const user = await requireStudent("/student/tests")
  return (
    <StudentRegisteredTestsClient
      tests={await loadStudentTests(user.id)}
      title="My tests"
      subtitle=""
    />
  )
}
