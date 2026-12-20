import { list } from "@/lib/admin/list"
import type { Query } from "@/lib/admin/model"
import { Records } from "@/components/admin/shared/listing"
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const data = await list("subjects", await searchParams)
  return <Records kind="subjects" data={data} />
}
