import { list } from "@/lib/admin/list"
import type { Query } from "@/lib/admin/model"
import { Records } from "@/components/admin/shared/listing"
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const data = await list("submissions", await searchParams)
  return <Records kind="submissions" data={data} />
}
