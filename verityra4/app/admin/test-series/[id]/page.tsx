import { Editor } from "@/components/admin/tests/editor"
import { editor } from "@/lib/admin/editor"
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const props = await editor("test-series", (await params).id)
  return <Editor kind="test-series" {...props} />
}
