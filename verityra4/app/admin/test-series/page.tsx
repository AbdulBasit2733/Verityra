import { list } from "@/lib/admin/list"
import type { Query } from "@/lib/admin/model"
import { Records } from "@/components/admin/shared/listing"
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const data = await list("test-series", await searchParams)
  return <Records kind="test-series" data={data} />
}
