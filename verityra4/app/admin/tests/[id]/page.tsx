import { Editor } from "@/components/admin/tests/editor"
import { editor } from "@/lib/admin/editor"
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const props = await editor("tests", (await params).id)
  return <Editor kind="tests" {...props} />
}
