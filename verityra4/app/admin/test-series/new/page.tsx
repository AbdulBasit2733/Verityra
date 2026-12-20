import { Editor } from "@/components/admin/tests/editor"
import { editor } from "@/lib/admin/editor"
export default async function Page() {
  const props = await editor("test-series")
  return <Editor kind="test-series" {...props} />
}
