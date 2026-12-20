import { Detail } from "@/components/shared/detail"
import { papers, preview } from "@/lib/public-learning-data"
export const dynamic = "force-dynamic"
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <Detail
      item={(await papers()).find((x) => x.id === id)}
      preview={preview}
      page="Question Papers"
    />
  )
}
