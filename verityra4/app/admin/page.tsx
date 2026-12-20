import { Dashboard } from "@/components/admin/overview/dashboard"
import { overview } from "@/lib/admin/overview"
import type { Query } from "@/lib/admin/model"
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const data = await overview(await searchParams)
  return <Dashboard key={data.start + data.end} data={data} />
}
