"use server"
import { requireStudent } from "@/lib/auth-guard"
import { loadStudentTests } from "@/lib/student-tests-data"
import { loadStudentDownloads } from "@/lib/student-downloads-data"
export async function studentSearch() {
  const { id } = await requireStudent("/student/dashboard")
  const [tests, groups] = await Promise.all([
    loadStudentTests(id),
    loadStudentDownloads(id),
  ])
  return [
    ...tests
      .filter((t) => !t.isPendingCatalogContainer)
      .map((t) => ({
        name: t.testTitle,
        href: "/student/tests/" + (t.testId || t.testSeriesId),
      })),
    ...groups.flatMap((g) =>
      g.resources.map((r) => ({
        name: g.testTitle + " / " + r.title,
        href: "/student/downloads?q=" + encodeURIComponent(r.title),
      }))
    ),
  ]
}
