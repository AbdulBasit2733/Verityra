import { Editor } from "@/components/admin/tests/editor"
import { editor } from "@/lib/admin/editor"
export default async function Page() {
  const props = await editor("question-papers")
  return <Editor kind="question-papers" {...props} />
}
