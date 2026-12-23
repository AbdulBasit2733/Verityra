import { FolderOpen, Library } from "lucide-react"
import { DownloadResourceCard } from "./download-resource-card"
import type { StudentDownloadGroup } from "./types"

export function DownloadResourceGroup({
  group,
  list,
}: {
  group: StudentDownloadGroup
  list: boolean
}) {
  const Icon = group.isQuestionPaperLibrary ? Library : FolderOpen
  return (
    <section className="space-y-2.5">
      <header className="flex items-center gap-2">
        <Icon className="size-4 shrink-0 text-primary" aria-hidden />
        <h2 className="text-sm font-bold">
          {group.isQuestionPaperLibrary
            ? "Question paper library"
            : group.testTitle}
        </h2>
        <span className="shrink-0 text-xs text-muted-foreground">
          {group.resources.length}{" "}
          {group.resources.length === 1 ? "file" : "files"}
        </span>
      </header>
      <ul
        className={
          list
            ? "divide-y rounded-lg border bg-card"
            : "grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3"
        }
      >
        {group.resources.map((r) => (
          <DownloadResourceCard key={r.type + r.id} resource={r} list={list} />
        ))}
      </ul>
    </section>
  )
}
