import { Detail } from "@/components/shared/detail"
import { courses, preview } from "@/lib/public-learning-data"
export const dynamic = "force-dynamic"
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <Detail
      item={(await courses()).find((x) => x.id === id)}
      preview={preview}
      page="Test Series"
    />
  )
}
