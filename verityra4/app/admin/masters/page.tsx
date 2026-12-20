import { authorizeAdminPage } from "@/lib/admin/access"
import { prisma } from "@/lib/prisma"
import { Masters } from "@/components/admin/masters/overview"
export default async function Page() {
  await authorizeAdminPage("/admin/masters")
  const counts = await Promise.all([
    prisma.boardMaster.count(),
    prisma.standardMaster.count(),
    prisma.subjectMaster.count(),
  ])
  return <Masters counts={counts} />
}
