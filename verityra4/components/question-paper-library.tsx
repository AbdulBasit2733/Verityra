"use client"
import { useSearchParams } from "next/navigation"

import * as React from "react"
import Link from "next/link"
import {
  FileText,
  Search,
  SlidersHorizontal,
  Download,
  Eye,
  Award,
  Clock,
  RotateCcw,
  X,
  Layers,
  ArrowRight,
  CheckCircle,
  GraduationCap,
  BookOpen,
  Calendar,
  LayoutList,
  LayoutGrid,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GlobalPagination } from "@/components/ui/pagination"
import { AdminPdfPreviewModal } from "@/components/admin/question-papers/admin-pdf-preview-modal"
import {
  QuestionPaperItem,
  EXAMINATION_STREAMS,
} from "@/lib/mock-question-papers"
import {
  PopoverDropdownFilter,
  FilterOption,
} from "@/components/ui/popover-dropdown-filter"

function paperClass(paper: QuestionPaperItem) {
  const value =
    paper.standard?.trim() ||
    (paper.title + " " + paper.category).match(
      /\bclass\s*(8|9|10|11|12)\b/i
    )?.[1]
  if (!value) return ""
  return value.replace(/^(?:class\s*)?(8|9|10|11|12)(?:th)?$/i, "Class $1")
}
export function QuestionPaperLibrary({
  papers,
}: {
  papers: QuestionPaperItem[]
}) {
  const params = useSearchParams()
  const standard = params.get("standard") || "ALL"
  const classOptions = Array.from(
    new Set(papers.map(paperClass).filter(Boolean))
  )
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((value) => ({ value, label: value }))
  const classFilter = classOptions.length > 0 && (
    <PopoverDropdownFilter
      title="Class"
      icon={GraduationCap}
      options={classOptions}
      selectedValue={standard}
      onSelect={(v) => update("standard", v)}
      allLabel="All classes"
    />
  )
  const query = params.get("q") || ""
  const streamFilter = params.get("stream") || "ALL"
  const subjectFilter = params.get("subject") || "ALL"
  const yearFilter = params.get("year") || "ALL"
  const sortBy = params.get("sort") || "NEWEST"
  const pageSize = [6, 9, 12, 24].includes(Number(params.get("size")))
    ? Number(params.get("size"))
    : 9
  const viewMode = params.get("view") === "grid" ? "grid" : "list"
  const suffix = params.size ? "?" + params.toString() : ""
  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    if (key !== "page" && key !== "view") next.delete("page")
    if (value && (key === "q" || !["ALL", "NEWEST", "list"].includes(value)))
      next.set(key, value)
    else next.delete(key)
    window.history[key === "q" ? "replaceState" : "pushState"](
      null,
      "",
      next.size ? "/question-papers?" + next : "/question-papers"
    )
  }
  const setQuery = (v: string) => update("q", v)
  const setStreamFilter = (v: string) => update("stream", v)
  const setSubjectFilter = (v: string) => update("subject", v)
  const setYearFilter = (v: string) => update("year", v)
  const setSortBy = (v: string) => update("sort", v)
  const setViewMode = (v: string) => update("view", v)
  const setCurrentPage = (v: number) => update("page", String(v))
  const setPageSize = (v: number) => update("size", String(v))
  // Preview modal state
  const [previewPaper, setPreviewPaper] =
    React.useState<QuestionPaperItem | null>(null)

  // 1. Examination Stream Options (Pre-populated with authoritative streams + actual counts)
  const streamOptions: FilterOption[] = React.useMemo(() => {
    const presentStreams = new Set(papers.map((p) => p.category))
    const allKnown = Array.from(
      new Set([...EXAMINATION_STREAMS, ...Array.from(presentStreams)])
    )

    return allKnown.map((stream) => {
      const count = papers.filter((p) => p.category === stream).length
      return {
        label: stream,
        value: stream,
        count: count > 0 ? count : undefined,
      }
    })
  }, [papers])

  // 2. Subject Options
  const subjectOptions: FilterOption[] = React.useMemo(() => {
    const subjectsMap = new Map<string, number>()
    papers.forEach((p) => {
      if (p.subject) {
        subjectsMap.set(p.subject, (subjectsMap.get(p.subject) || 0) + 1)
      }
    })

    return Array.from(subjectsMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([sub, count]) => ({
        label: sub,
        value: sub,
        count,
      }))
  }, [papers])

  // 3. Year Options
  const yearOptions: FilterOption[] = React.useMemo(() => {
    const yearsMap = new Map<number, number>()
    papers.forEach((p) => {
      if (p.year) {
        yearsMap.set(p.year, (yearsMap.get(p.year) || 0) + 1)
      }
    })

    return Array.from(yearsMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, count]) => ({
        label: `${year} Examination`,
        value: String(year),
        count,
      }))
  }, [papers])

  // Filter & Sort
  const filteredPapers = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const result = papers.filter((paper) => {
      const matchesStream =
        streamFilter === "ALL" || paper.category === streamFilter
      const matchesSubject =
        subjectFilter === "ALL" || paper.subject === subjectFilter
      const matchesYear =
        yearFilter === "ALL" || String(paper.year) === yearFilter

      const searchable =
        `${paper.title} ${paper.subject || ""} ${paper.category} ${paper.year || ""} ${paper.description || ""}`.toLowerCase()
      const matchesSearch = !q || searchable.includes(q)

      return (
        (standard === "ALL" || paperClass(paper) === standard) &&
        matchesStream &&
        matchesSubject &&
        matchesYear &&
        matchesSearch
      )
    })

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "MARKS_DESC":
          return (b.maxMarks || 0) - (a.maxMarks || 0)
        case "DURATION_DESC":
          return (b.durationMinutes || 0) - (a.durationMinutes || 0)
        case "DOWNLOADS_DESC":
          return (b.downloadsCount || 0) - (a.downloadsCount || 0)
        case "TITLE_ASC":
          return a.title.localeCompare(b.title)
        case "NEWEST":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
      }
    })

    return result
  }, [papers, standard, query, streamFilter, subjectFilter, yearFilter, sortBy])

  const filterCount = [
    standard,
    streamFilter,
    subjectFilter,
    yearFilter,
  ].filter((value) => value !== "ALL").length
  const hasActiveFilters =
    standard !== "ALL" ||
    Boolean(query.trim()) ||
    streamFilter !== "ALL" ||
    subjectFilter !== "ALL" ||
    yearFilter !== "ALL"

  const handleResetFilters = () =>
    window.history.pushState(null, "", "/question-papers")

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredPapers.length / pageSize))
  const currentPage = Math.min(
    totalPages,
    Math.max(1, Math.floor(Number(params.get("page")) || 1))
  )
  const paginatedPapers = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredPapers.slice(start, start + pageSize)
  }, [filteredPapers, currentPage, pageSize])

  return (
    <div className="space-y-6">
      {/* 2-Column Catalog Workspace */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
        {/* Left Sticky Filter Sidebar */}
        <aside className="sticky top-24 hidden space-y-4 lg:block">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Document Library
            </p>
            <h2 className="mt-0.5 font-heading text-lg font-bold text-foreground">
              Filter papers
            </h2>
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            {classFilter}
            <div className="space-y-1.5">
              <PopoverDropdownFilter
                title="Examination Stream"
                icon={GraduationCap}
                options={streamOptions}
                selectedValue={streamFilter}
                onSelect={(value) => setStreamFilter(value)}
                searchPlaceholder="Search CBSE, NEET, JEE..."
                allLabel="All Examination Streams"
                className="w-full"
              />
            </div>

            {subjectOptions.length > 0 && (
              <div className="space-y-1.5">
                <PopoverDropdownFilter
                  title="Subject / Discipline"
                  icon={BookOpen}
                  options={subjectOptions}
                  selectedValue={subjectFilter}
                  onSelect={(value) => setSubjectFilter(value)}
                  searchPlaceholder="Search subjects..."
                  allLabel="All Subjects"
                  className="w-full"
                />
              </div>
            )}

            {yearOptions.length > 0 && (
              <div className="space-y-1.5">
                <PopoverDropdownFilter
                  title="Exam Year"
                  icon={Calendar}
                  options={yearOptions}
                  selectedValue={yearFilter}
                  onSelect={(value) => setYearFilter(value)}
                  searchPlaceholder="Search year..."
                  allLabel="All Years"
                  className="w-full"
                />
              </div>
            )}

            {/* Stream Quick Links List */}
            <div className="border-t border-border pt-3">
              <p className="mb-2 text-xs font-semibold text-slate-500">
                Popular Streams
              </p>
              <div className="flex flex-col gap-1">
                {[
                  "CBSE Board",
                  "ICSE / ISC Board",
                  "State Board (Maharashtra)",
                  "NEET-UG",
                  "JEE Main",
                  "JEE Advanced",
                  "NTSE & Olympiads",
                  "UGC NET",
                  "English Grammar",
                ].map((stream) => {
                  const isSelected = streamFilter === stream
                  const count = papers.filter(
                    (p) => p.category === stream
                  ).length
                  return (
                    <button
                      key={stream}
                      type="button"
                      onClick={() =>
                        setStreamFilter(isSelected ? "ALL" : stream)
                      }
                      className={`flex cursor-pointer items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                        isSelected
                          ? "bg-secondary font-bold text-primary"
                          : "text-slate-600 hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      <span className="truncate">{stream}</span>
                      {count > 0 && (
                        <span className="text-xs font-semibold text-slate-400">
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Stats Summary */}
            <div className="space-y-1.5 border-t border-border pt-3 text-xs text-slate-500">
              <div className="flex items-center justify-between">
                <span>Total Papers</span>
                <strong className="text-foreground">{papers.length}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Matching Results</span>
                <strong className="text-primary">
                  {filteredPapers.length}
                </strong>
              </div>
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full border-border text-xs font-semibold text-slate-700"
                onClick={handleResetFilters}
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset all filters
              </Button>
            )}
          </div>
        </aside>

        {/* Right Main Catalog Content */}
        <section className="min-w-0 space-y-6">
          {/* Search & Popover Filters Toolbar */}
          <div className="space-y-3 border-b border-border pb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search question papers"
                  placeholder="Search papers or subjects"
                  className="h-11 border-border bg-card pr-10 pl-10 text-sm"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear paper search"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center text-muted-foreground hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={sortBy}
                  items={{
                    NEWEST: "Newest first",
                    MARKS_DESC: "Highest marks",
                    DURATION_DESC: "Longest duration",
                    DOWNLOADS_DESC: "Most downloaded",
                    TITLE_ASC: "Title A to Z",
                  }}
                  onValueChange={(val) => {
                    if (val) setSortBy(val)
                  }}
                >
                  <SelectTrigger
                    aria-label="Sort papers"
                    size="sm"
                    className="h-11 w-full border-border bg-card text-xs font-semibold sm:w-[200px]"
                  >
                    <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NEWEST">Newest first</SelectItem>
                    <SelectItem value="MARKS_DESC">Highest marks</SelectItem>
                    <SelectItem value="DURATION_DESC">
                      Longest duration
                    </SelectItem>
                    <SelectItem value="DOWNLOADS_DESC">
                      Most downloaded
                    </SelectItem>
                    <SelectItem value="TITLE_ASC">Title: A to Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <details className="paper-filters lg:hidden">
              <summary>
                Filters {filterCount > 0 && "(" + filterCount + ")"}
              </summary>
              <div className="grid gap-2 pt-3 sm:grid-cols-2">
                {classFilter}
                <PopoverDropdownFilter
                  title="Stream"
                  icon={GraduationCap}
                  options={streamOptions}
                  selectedValue={streamFilter}
                  onSelect={(value) => setStreamFilter(value)}
                  searchPlaceholder="Search CBSE, NEET, JEE..."
                  allLabel="All Streams"
                />

                {subjectOptions.length > 0 && (
                  <PopoverDropdownFilter
                    title="Subject"
                    icon={BookOpen}
                    options={subjectOptions}
                    selectedValue={subjectFilter}
                    onSelect={(value) => setSubjectFilter(value)}
                    searchPlaceholder="Search subjects..."
                    allLabel="All Subjects"
                  />
                )}

                {yearOptions.length > 0 && (
                  <PopoverDropdownFilter
                    title="Year"
                    icon={Calendar}
                    options={yearOptions}
                    selectedValue={yearFilter}
                    onSelect={(value) => setYearFilter(value)}
                    searchPlaceholder="Search years..."
                    allLabel="All Years"
                  />
                )}

                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleResetFilters}
                    className="h-10 px-2.5 text-xs font-semibold text-primary hover:bg-secondary"
                  >
                    <RotateCcw className="mr-1 h-3.5 w-3.5" /> Clear Filters
                  </Button>
                )}
              </div>
            </details>
          </div>

          {/* Results Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Available papers
              </h2>
              <p role="status" className="text-sm text-muted-foreground">
                Showing {filteredPapers.length} of {papers.length}{" "}
                {papers.length === 1 ? "paper" : "papers"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-md border border-border bg-card p-0.5">
                <button
                  type="button"
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                  className={`flex min-h-11 items-center gap-1 rounded px-2.5 py-1 text-sm font-semibold transition-colors ${
                    viewMode === "list"
                      ? "bg-primary text-primary-foreground"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Compact List View"
                >
                  <LayoutList className="h-3.5 w-3.5" />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                  className={`flex min-h-11 items-center gap-1 rounded px-2.5 py-1 text-sm font-semibold transition-colors ${
                    viewMode === "grid"
                      ? "bg-primary text-primary-foreground"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
              </div>
              <Badge
                variant="outline"
                className="hidden gap-1.5 border-border bg-card text-primary sm:inline-flex"
              >
                <CheckCircle className="h-3 w-3" /> Official Papers
              </Badge>
            </div>
          </div>

          {/* Catalog Items: List or Grid */}
          {paginatedPapers.length > 0 ? (
            viewMode === "list" ? (
              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                {paginatedPapers.map((paper) => (
                  <div
                    key={paper.id}
                    className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-secondary/30 md:flex-row md:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border/60 bg-secondary text-primary sm:flex">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className="rounded-sm border border-border/80 bg-secondary text-xs font-semibold text-primary">
                            {paper.category}
                          </Badge>
                          {paper.year && (
                            <span className="text-[11px] font-semibold text-slate-500">
                              {paper.year} Examination
                            </span>
                          )}
                          {paper.testSeriesTitle && paper.testSeriesId && (
                            <Link
                              href={`/tests/${paper.testSeriesId}`}
                              className="inline-flex items-center gap-1 rounded border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
                            >
                              <Layers className="h-3 w-3" />
                              Included in {paper.testSeriesTitle}
                            </Link>
                          )}
                        </div>
                        <Link
                          href={`/question-papers/${paper.id}${suffix}`}
                          className="line-clamp-1 block font-heading text-sm font-bold text-foreground transition-colors hover:text-primary sm:text-base"
                        >
                          {paper.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span>{paper.subject || "General"}</span>
                          <span>·</span>
                          <span className="flex items-center gap-1 font-semibold text-slate-700">
                            <Award className="h-3 w-3 text-primary" />{" "}
                            {paper.maxMarks} Marks
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-400" />{" "}
                            {paper.durationMinutes
                              ? `${paper.durationMinutes} Mins`
                              : "PDF Format"}
                          </span>
                          {paper.downloadsCount > 0 && (
                            <>
                              <span>·</span>
                              <span className="text-slate-500">
                                {paper.downloadsCount} downloads
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1 self-end sm:self-center">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={"Preview " + paper.title}
                        onClick={() => setPreviewPaper(paper)}
                        className="min-h-11 rounded-md border-border text-xs font-semibold text-primary hover:bg-secondary"
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" /> Preview
                      </Button>
                      <a
                        href={`${paper.fileUrl}${paper.fileUrl.includes("?") ? "&" : "?"}download=1`}
                        download
                        aria-label={"Download " + paper.title}
                        data-slot="button"
                        className={buttonVariants({
                          size: "sm",
                          className:
                            "min-h-11 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90",
                        })}
                      >
                        <Download className="mr-1 h-3.5 w-3.5" /> Download
                      </a>
                      <Link
                        href={`/question-papers/${paper.id}${suffix}`}
                        title="View syllabus and instructions"
                        aria-label={
                          "View syllabus and instructions for " + paper.title
                        }
                        className="grid size-11 place-items-center rounded-full text-primary hover:bg-secondary"
                      >
                        <ArrowRight size={18} aria-hidden />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedPapers.map((paper) => (
                  <Card
                    key={paper.id}
                    className="flex h-full flex-col border-border bg-card shadow-none transition-colors hover:border-primary"
                  >
                    <CardHeader className="gap-2.5 p-5 pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <Badge className="rounded-sm border border-border/80 bg-secondary text-[11px] font-semibold text-primary">
                          {paper.category}
                        </Badge>
                        {paper.year && (
                          <span className="rounded-sm bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                            {paper.year}
                          </span>
                        )}
                      </div>
                      <CardTitle className="mt-1 line-clamp-2 font-heading text-base leading-snug font-bold text-foreground">
                        {paper.title}
                      </CardTitle>
                      {paper.testSeriesTitle && paper.testSeriesId && (
                        <Link
                          href={`/tests/${paper.testSeriesId}`}
                          className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-semibold text-indigo-700 hover:underline"
                        >
                          <Layers className="h-3 w-3" /> Part of{" "}
                          {paper.testSeriesTitle} &rarr;
                        </Link>
                      )}
                      {paper.description && (
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {paper.description}
                        </p>
                      )}
                    </CardHeader>

                    <CardContent className="mt-auto px-5 py-3">
                      <div className="grid grid-cols-2 gap-2.5 border-t border-border/80 pt-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1.5 font-semibold text-foreground">
                          <Award className="h-3.5 w-3.5 text-primary" />{" "}
                          {paper.maxMarks} Marks
                        </span>
                        {paper.durationMinutes ? (
                          <span className="flex items-center gap-1.5 text-slate-500">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />{" "}
                            {paper.durationMinutes} Mins
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-slate-500">
                            <FileText className="h-3.5 w-3.5 text-slate-400" />{" "}
                            PDF Format
                          </span>
                        )}
                      </div>
                    </CardContent>

                    <CardFooter className="flex flex-col gap-2 rounded-b-md border-t border-border p-4">
                      <div className="flex w-full gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={"Preview " + paper.title}
                          onClick={() => setPreviewPaper(paper)}
                          className="min-h-11 flex-1 rounded-md border-border text-xs font-semibold text-primary hover:bg-secondary"
                        >
                          <Eye className="mr-1.5 h-3.5 w-3.5" /> Preview
                        </Button>

                        <a
                          href={`${paper.fileUrl}${paper.fileUrl.includes("?") ? "&" : "?"}download=1`}
                          download
                          aria-label={"Download " + paper.title}
                          data-slot="button"
                          className={buttonVariants({
                            size: "sm",
                            className:
                              "min-h-11 flex-1 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90",
                          })}
                        >
                          <Download className="mr-1.5 h-3.5 w-3.5" /> Download
                        </a>
                      </div>

                      <Link
                        href={`/question-papers/${paper.id}${suffix}`}
                        className="inline-flex min-h-11 items-center justify-center text-center text-sm font-medium text-slate-500 transition-colors hover:text-primary"
                      >
                        View syllabus details &amp; instructions &rarr;
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )
          ) : (
            <div className="rounded-md border border-dashed border-border bg-card p-12 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <h3 className="text-base font-bold text-foreground">
                No matching question papers
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                Try searching for another subject or clear your active filters
                to view all papers.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 rounded-md border-border text-xs font-semibold"
                onClick={handleResetFilters}
              >
                Reset all filters
              </Button>
            </div>
          )}

          {/* Pagination */}
          {filteredPapers.length > pageSize && (
            <div className="pt-4">
              <GlobalPagination
                totalItems={filteredPapers.length}
                totalPages={totalPages}
                pageSize={pageSize}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => {
                  setPageSize(size)
                }}
                pageSizeOptions={[6, 9, 12, 24]}
              />
            </div>
          )}
        </section>
      </div>

      {/* In-Browser PDF Preview Modal */}
      {previewPaper && (
        <AdminPdfPreviewModal
          open={Boolean(previewPaper)}
          onOpenChange={(open) => !open && setPreviewPaper(null)}
          title={previewPaper.title}
          fileUrl={previewPaper.fileUrl}
        />
      )}
    </div>
  )
}
