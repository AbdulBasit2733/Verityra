import { requireStudent } from "@/lib/auth-guard"
import { loadStudentDownloads } from "@/lib/student-downloads-data"
import { StudentDownloadsClient } from "@/components/student/downloads/student-downloads-client"
export const dynamic = "force-dynamic"
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const initialQuery = typeof q === "string" ? q : ""
  const user = await requireStudent("/student/downloads")
  return (
    <StudentDownloadsClient
      initialQuery={initialQuery}
      key={initialQuery}
      groups={await loadStudentDownloads(user.id)}
    />
  )
}
