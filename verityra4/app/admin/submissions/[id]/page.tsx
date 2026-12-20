import { ReviewScreen } from "@/components/admin/submissions/review"
import { review } from "@/lib/admin/editor"
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ReviewScreen data={await review(id)} />
}
