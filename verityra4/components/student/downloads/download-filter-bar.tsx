import { LayoutGrid, List, Search, X, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { fileLabels } from "./download-resource-card"

export function DownloadFilterBar({
  query,
  setQuery,
  kind,
  setKind,
  list,
  setList,
  order,
  setOrder,
}: {
  order: string
  setOrder: (v: string) => void
  query: string
  setQuery: (q: string) => void
  kind: string
  setKind: (k: string) => void
  list: boolean
  setList: (v: boolean) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 p-3 sm:gap-3">
      <div className="relative basis-full sm:mr-auto sm:max-w-xl sm:flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search downloads"
          className="pr-11 pl-9"
          placeholder="Search files or subjects"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-0 -translate-y-1/2"
            aria-label="Clear search"
            onClick={() => setQuery("")}
          >
            <X />
          </Button>
        )}
      </div>
      <div className="relative min-w-32 flex-1 max-[374px]:basis-full sm:flex-none">
        <select
          aria-label="File type"
          className="h-11 w-full appearance-none rounded-md border border-input bg-card pr-8 pl-3 text-[13px] font-medium focus-visible:outline-ring md:h-9"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="">All types</option>
          {Object.entries(fileLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
      </div>
      <select
        aria-label="Sort files within groups"
        className="h-11 rounded-md border bg-card px-2 text-[13px] max-[374px]:flex-1 md:h-9"
        value={order}
        onChange={(e) => setOrder(e.target.value)}
      >
        <option value="newest">Newest</option>
        <option value="name">A to Z</option>
      </select>
      <div
        role="group"
        aria-label="File layout"
        className="ml-auto flex rounded-md bg-muted ring-1 ring-border"
      >
        {[LayoutGrid, List].map((Icon, i) => (
          <Button
            key={i}
            variant="ghost"
            size="icon"
            title={i ? "List view" : "Grid view"}
            aria-label={i ? "List view" : "Grid view"}
            aria-pressed={list === Boolean(i)}
            className="text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-primary"
            onClick={() => setList(Boolean(i))}
          >
            <Icon className="size-4" />
          </Button>
        ))}
      </div>
    </div>
  )
}
