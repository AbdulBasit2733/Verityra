import { cookies } from "next/headers"
import { requireStudent } from "@/lib/auth-guard"
import { StudentShell } from "@/components/student/student-shell"
import "../workspace.css"
import "./student.css"

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireStudent("/student/dashboard")
  const saved = (await cookies()).get("student_sidebar")?.value
  return (
    <StudentShell
      name={user.name || "Student"}
      email={user.email || ""}
      preference={saved === undefined ? undefined : saved === "true"}
    >
      {children}
    </StudentShell>
  )
}
