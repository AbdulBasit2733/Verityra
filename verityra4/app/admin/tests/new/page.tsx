import { Editor } from "@/components/admin/tests/editor"
import { editor } from "@/lib/admin/editor"
export default async function Page() {
  const props = await editor("tests")
  return <Editor kind="tests" {...props} />
}
