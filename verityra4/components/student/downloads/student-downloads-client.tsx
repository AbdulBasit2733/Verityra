"use client"
import { useState, useSyncExternalStore } from "react"
import { PageHeader } from "@/components/ui/page-header"
import { DownloadEmptyState } from "./download-empty-state"
import { DownloadFilterBar } from "./download-filter-bar"
import { DownloadResourceGroup } from "./download-resource-group"
import { fileLabels } from "./download-resource-card"
import type { StudentDownloadGroup } from "./types"

const layoutKey = "izone-file-layout"
const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify)
  return () => window.removeEventListener("storage", notify)
}
function storedList() {
  try {
    return localStorage.getItem(layoutKey) === "list"
  } catch {
    return false
  }
}
const sources = ["All files", "My tests", "Question papers"] as const
export function StudentDownloadsClient({
  groups,
  initialQuery = "",
}: {
  groups: StudentDownloadGroup[]
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [kind, setKind] = useState("")
  const [source, setSource] = useState<(typeof sources)[number]>("All files")
  const [order, setOrder] = useState("newest")
  const saved = useSyncExternalStore(subscribe, storedList, () => false)
  const [selected, choose] = useState<boolean | null>(null)
  const list = selected ?? saved
  function setList(value: boolean) {
    choose(value)
    try {
      localStorage.setItem(layoutKey, value ? "list" : "grid")
    } catch {
      /* Session only when storage is restricted. */
    }
  }
  const words = query.trim().toLowerCase().split(/\s+/)
  const active = Boolean(query.trim() || kind || source !== "All files")
  const counts = { "All files": 0, "My tests": 0, "Question papers": 0 }
  const filtered = groups.flatMap((group) => {
    const origin = group.isQuestionPaperLibrary ? "Question papers" : "My tests"
    const resources = group.resources.filter((r) => {
      if (kind && kind !== r.type) return false
      const text = [
        group.testTitle,
        r.title,
        r.category,
        r.description,
        fileLabels[r.type],
      ]
        .join(" ")
        .toLowerCase()
      return words.every((word) => text.includes(word))
    })
    resources.sort((a, b) =>
      order === "name"
        ? a.title.localeCompare(b.title, "en", { numeric: true })
        : Date.parse(b.createdAt) - Date.parse(a.createdAt)
    )
    counts[origin] += resources.length
    counts["All files"] += resources.length
    return resources.length && (source === "All files" || source === origin)
      ? [{ ...group, resources }]
      : []
  })
  function reset() {
    setQuery("")
    setKind("")
    setSource("All files")
  }
  return (
    <div className="space-y-5">
      <PageHeader
        className="flex-row [&_p]:line-clamp-2"
        title="Downloads"
        subtitle="Your papers and answer sheets"
      />
      <section
        aria-label="Find downloads"
        className="rounded-lg border bg-card"
      >
        <div
          className="flex gap-3 border-b px-3 sm:gap-6 sm:px-4"
          role="group"
          aria-label="File source"
        >
          {sources.map((label) => (
            <button
              key={label}
              type="button"
              aria-pressed={source === label}
              onClick={() => setSource(label)}
              className="-mb-px flex min-h-11 items-center gap-2 border-b-2 border-transparent text-xs font-semibold text-muted-foreground hover:text-primary focus-visible:outline-ring aria-pressed:border-primary aria-pressed:text-primary sm:text-sm"
            >
              {label}
              <span className="hidden rounded bg-muted px-1.5 text-xs tabular-nums sm:inline">
                {counts[label]}
              </span>
            </button>
          ))}
        </div>
        <DownloadFilterBar
          {...{
            query,
            setQuery,
            kind,
            setKind,
            list,
            setList,
            order,
            setOrder,
          }}
        />
      </section>
      <p role="status" className="sr-only">
        {counts[source]} files in {source}
      </p>
      {filtered.length ? (
        filtered.map((group) => (
          <DownloadResourceGroup
            key={group.testSeriesId}
            group={group}
            list={list}
          />
        ))
      ) : (
        <DownloadEmptyState filtered={active} reset={reset} />
      )}
    </div>
  )
}
