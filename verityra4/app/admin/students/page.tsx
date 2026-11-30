import { prisma } from "@/lib/prisma"
import {
  AdminStudentRegistrationRow,
  AdminStudentsClient,
} from "@/components/admin/students/admin-students-client"

export const dynamic = "force-dynamic"

interface AdminRegistrationQueryRow {
  id: string
  attemptsUsed: number
  maxAttempts: number
  registeredAt: Date | string
  user: { name: string | null; email: string | null } | null
  test: { title: string; subject: string } | null
  testSeries: { title: string } | null
}

export default async function AdminStudentsPage() {
  let registrations: AdminRegistrationQueryRow[] = []

  try {
    registrations = await prisma.testRegistration.findMany({
      take: 100,
      select: {
        id: true,
        attemptsUsed: true,
        maxAttempts: true,
        registeredAt: true,
        user: {
          select: { name: true, email: true },
        },
        test: {
          select: { title: true, subject: true },
        },
        testSeries: {
          select: { title: true },
        },
      },
      orderBy: { registeredAt: "desc" },
    })
  } catch (error) {
    console.error(
      "[AdminStudentsPage] Database query error, using fallback:",
      error
    )
    registrations = [
      {
        id: "demo-reg-1",
        attemptsUsed: 3,
        maxAttempts: 3,
        registeredAt: new Date(),
        user: { name: "Aarav Sharma", email: "aarav@example.com" },
        test: null,
        testSeries: { title: "CBSE Class 10 Mathematics Full Syllabus Mock" },
      },
    ]
  }

  const rows: AdminStudentRegistrationRow[] = registrations.map((reg) => {
    const subjectTitle = reg.test?.title || null
    const seriesTitle = reg.testSeries?.title || null
    const testTitle = subjectTitle
      ? seriesTitle && seriesTitle.toLowerCase() !== subjectTitle.toLowerCase()
        ? `${subjectTitle} (${seriesTitle})`
        : subjectTitle
      : seriesTitle || "Subject Test"

    return {
      id: reg.id,
      studentName: reg.user?.name || "Student",
      studentEmail: reg.user?.email || "",
      testTitle,
      attemptsUsed: reg.attemptsUsed,
      maxAttempts: reg.maxAttempts,
      registeredAt: new Date(reg.registeredAt).toISOString(),
    }
  })

  return <AdminStudentsClient registrations={rows} />
}
