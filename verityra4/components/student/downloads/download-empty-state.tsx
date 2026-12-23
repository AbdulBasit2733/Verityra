import Link from "next/link"
import { FolderSearch, FolderOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
export function DownloadEmptyState({
  filtered,
  reset,
}: {
  filtered: boolean
  reset: () => void
}) {
  const Icon = filtered ? FolderSearch : FolderOpen
  return (
    <section className="flex flex-col items-center gap-2 rounded-lg border bg-card px-4 py-14 text-center">
      <Icon
        className="mb-2 size-9 text-primary"
        strokeWidth={1.5}
        aria-hidden
      />
      <h2 className="font-bold">
        {filtered ? "No files match your filters" : "Your library is empty"}
      </h2>
      <p className="mb-3 text-muted-foreground">
        {filtered
          ? "Try a shorter search or show all file types."
          : "Enrol in a test to get its papers and answer sheets."}
      </p>
      {filtered ? (
        <Button variant="outline" onClick={reset}>
          Clear filters
        </Button>
      ) : (
        <Button render={<Link href="/tests" />}>Explore tests</Button>
      )}
    </section>
  )
}
