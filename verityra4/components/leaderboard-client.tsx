"use client"

import { useMemo, useState } from "react"
import { useSession } from "next-auth/react"
import {
  BarChart3,
  BookOpen,
  ChevronRight,
  Info,
  Search,
  Sparkles,
  Star,
  Trophy,
  X,
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BRAND_CONFIG } from "@/lib/brand"
import type {
  LeaderboardBoards,
  LeaderboardEntry,
  LeaderboardMode,
} from "@/lib/leaderboard-ranking"
import { cn } from "@/lib/utils"
import { initials } from "./leader-board-parts"
import { LeaderboardOverview } from "./leaderboard-overview"
import { LeaderboardScorecardDrawer } from "./leaderboard-scorecard-drawer"

export type { LeaderboardEntry, LeaderboardMode, LeaderboardBoards }

export function LeaderboardClient({
  boards,
  rankings,
}: {
  boards?: LeaderboardBoards
  rankings?: LeaderboardEntry[]
}) {
  const { data: session } = useSession()
  const currentUserId = session?.user?.id

  const [mode, setMode] = useState<LeaderboardMode>("test-series")
  const [selectedStandard, setSelectedStandard] = useState<string>("ALL")
  const [selectedTitle, setSelectedTitle] = useState<string>("ALL")
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [activeStudent, setActiveStudent] = useState<LeaderboardEntry | null>(
    null
  )

  const baseEntries = useMemo(() => {
    if (boards) {
      return mode === "test-series"
        ? boards.testSeriesRankings
        : boards.subjectTestRankings
    }
    return rankings ?? []
  }, [boards, rankings, mode])

  // Distinct standards from real data
  const standardOptions = useMemo(() => {
    const set = new Set<string>()
    for (const item of baseEntries) {
      if (item.standard) set.add(item.standard)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [baseEntries])

  // Cohort filtered by standard
  const standardCohort = useMemo(() => {
    if (selectedStandard === "ALL") return baseEntries
    return baseEntries.filter((item) => item.standard === selectedStandard)
  }, [baseEntries, selectedStandard])

  // Distinct paper / series titles for the exam selector dropdown
  const titleOptions = useMemo(() => {
    const set = new Set<string>()
    for (const item of standardCohort) {
      if (item.testTitle) set.add(item.testTitle)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [standardCohort])

  // Distinct subjects & #1 topper per subject (for Subject Test mode)
  const { subjectOptions, subjectToppers } = useMemo(() => {
    const subjectEntries = boards ? boards.subjectTestRankings : baseEntries
    const scoped =
      selectedStandard === "ALL"
        ? subjectEntries
        : subjectEntries.filter((e) => e.standard === selectedStandard)

    const bySubject = new Map<string, LeaderboardEntry>()
    const subjects = new Set<string>()

    for (const entry of scoped) {
      const sub = entry.subjectName || entry.testTitle
      subjects.add(sub)
      const currentTop = bySubject.get(sub)
      if (
        !currentTop ||
        entry.percentage > currentTop.percentage ||
        (entry.percentage === currentTop.percentage &&
          entry.score > currentTop.score)
      ) {
        bySubject.set(sub, entry)
      }
    }

    return {
      subjectOptions: Array.from(subjects).sort((a, b) => a.localeCompare(b)),
      subjectToppers: Array.from(bySubject.entries()).map(([subject, entry]) => ({
        subject,
        entry,
      })),
    }
  }, [boards, baseEntries, selectedStandard])

  // Ranked cohort after applying standard, paper/series, and subject filters
  const rankedCohort = useMemo(() => {
    let list = standardCohort

    if (selectedTitle !== "ALL") {
      list = list.filter((item) => item.testTitle === selectedTitle)
    }

    if (mode === "subject-test" && selectedSubject !== "ALL") {
      list = list.filter(
        (item) => (item.subjectName || item.testTitle) === selectedSubject
      )
    }

    return [...list]
      .sort((a, b) => {
        if (b.percentage !== a.percentage) return b.percentage - a.percentage
        if (b.score !== a.score) return b.score - a.score
        return (
          new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
        )
      })
      .map((item, idx) => ({
        ...item,
        rank: idx + 1,
      }))
  }, [standardCohort, selectedTitle, mode, selectedSubject])

  // Search-filtered list for merit rows
  const query = searchQuery.trim().toLowerCase()
  const showPodium = rankedCohort.length >= 3 && query === ""
  const displayRows = useMemo(() => {
    return rankedCohort.filter((item) => {
      const matchesQuery =
        query === "" ||
        item.studentName.toLowerCase().includes(query) ||
        item.testTitle.toLowerCase().includes(query) ||
        (item.subjectName?.toLowerCase().includes(query) ?? false)
      if (!matchesQuery) return false
      if (showPodium && item.rank <= 3) return false
      return true
    })
  }, [rankedCohort, query, showPodium])

  const myEntry = useMemo(
    () =>
      currentUserId
        ? rankedCohort.find((item) => item.userId === currentUserId) ?? null
        : null,
    [rankedCohort, currentUserId]
  )

  const handleModeChange = (nextMode: LeaderboardMode) => {
    setMode(nextMode)
    setSelectedTitle("ALL")
    setSelectedSubject("ALL")
  }

  const resetFilters = () => {
    setSearchQuery("")
    setSelectedStandard("ALL")
    setSelectedTitle("ALL")
    setSelectedSubject("ALL")
  }

  const hasAnyData = boards
    ? boards.testSeriesRankings.length > 0 ||
      boards.subjectTestRankings.length > 0
    : (rankings?.length ?? 0) > 0

  if (!hasAnyData) {
    return (
      <div className="ui-page py-12">
        <div className="ui-panel-flat mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-md bg-[var(--surface-sunken)] text-primary">
            <Trophy className="h-6 w-6" aria-hidden />
          </span>
          <p className="text-lg font-bold text-foreground">No rankings yet</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Rankings appear here once evaluations are finalized and published.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("min-h-screen", myEntry ? "pb-28" : "pb-14")}>
      {/* STICKY INK CONTROL HEADER */}
      <header className="ui-ink-surface sticky top-0 z-30 border-b border-white/10 shadow-sm">
        <div className="ui-page py-4">
          {/* Top Row: Title + Search + Standard Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-inner">
                  <Trophy className="h-4 w-4" aria-hidden />
                </div>
                <h1 className="font-heading text-lg font-bold tracking-tight text-white sm:text-xl">
                  {BRAND_CONFIG.name} Leaderboard
                </h1>
                <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-primary/30 px-2.5 py-0.5 text-xs font-medium text-blue-100">
                  {selectedStandard === "ALL"
                    ? "All Standards"
                    : `${selectedStandard} Standard`}
                </span>
              </div>
              <p className="mt-1 hidden text-xs text-slate-300 sm:block">
                Aggregate Test Series &amp; Subject Peer Benchmarks
              </p>
            </div>

            {/* Controls: Search + Standard Dropdown */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-52">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-300"
                  aria-hidden
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find student or paper..."
                  aria-label="Search student or paper"
                  className="h-9 w-full rounded-md border border-white/15 bg-white/10 pr-8 pl-9 text-xs text-white placeholder-slate-300 transition focus:border-transparent focus:ring-2 focus:ring-primary focus:outline-none sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>

              {standardOptions.length > 0 && (
                <Select
                  value={selectedStandard}
                  onValueChange={(val) => {
                    setSelectedStandard(val || "ALL")
                    setSelectedTitle("ALL")
                    setSelectedSubject("ALL")
                  }}
                >
                  <SelectTrigger
                    aria-label="Filter by standard"
                    className="h-9 w-[132px] border-white/15 bg-white/10 text-xs font-medium text-white hover:bg-white/15 sm:w-[148px] sm:text-sm"
                  >
                    <SelectValue placeholder="All Standards" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Standards</SelectItem>
                    {standardOptions.map((std) => (
                      <SelectItem key={std} value={std}>
                        {std}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          {/* Second Row: Segmented Mode Switcher + Exam / Series Selector */}
          {boards && (
            <div className="mt-3.5 flex flex-col gap-3 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="tablist"
                aria-label="Ranking mode"
                className="inline-flex w-full rounded-md border border-white/15 bg-white/5 p-1 sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "test-series"}
                  onClick={() => handleModeChange("test-series")}
                  className={cn(
                    "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-initial sm:text-sm",
                    mode === "test-series"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-slate-300 hover:text-white"
                  )}
                >
                  <BarChart3 className="h-4 w-4 shrink-0" aria-hidden />
                  <span>Test Series</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "subject-test"}
                  onClick={() => handleModeChange("subject-test")}
                  className={cn(
                    "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-initial sm:text-sm",
                    mode === "subject-test"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-slate-300 hover:text-white"
                  )}
                >
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
                  <span>Subject Test</span>
                </button>
              </div>

              {titleOptions.length > 0 && (
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <span className="shrink-0 text-xs font-medium text-slate-300">
                    {mode === "test-series" ? "Test Series:" : "Exam Paper:"}
                  </span>
                  <Select
                    value={selectedTitle}
                    onValueChange={(val) => setSelectedTitle(val || "ALL")}
                  >
                    <SelectTrigger
                      aria-label={
                        mode === "test-series"
                          ? "Select test series"
                          : "Select exam paper"
                      }
                      className="h-9 w-full max-w-[260px] border-white/15 bg-white/10 text-xs font-semibold text-white hover:bg-white/15 sm:w-64 sm:text-sm"
                    >
                      <SelectValue
                        placeholder={
                          mode === "test-series"
                            ? "All Test Series"
                            : "All Subject Tests"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">
                        {mode === "test-series"
                          ? "All Test Series"
                          : "All Subject Tests"}
                      </SelectItem>
                      {titleOptions.map((title) => (
                        <SelectItem key={title} value={title}>
                          {title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTENT CONTAINER */}
      <div className="ui-page space-y-5 pt-5">
        {/* TEST SERIES INFO BANNER */}
        {mode === "test-series" && (
          <section className="flex flex-col justify-between gap-3 rounded-md border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Info className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Aggregate Percentage Ranking (All Subject Tests)
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Best obtained marks across every subject in a Test Series are
                  summed and divided by total subject test marks to compute
                  overall{" "}
                  <span className="font-semibold text-foreground">
                    Percentage (%)
                  </span>
                  . Tap any row or badge to inspect subject peer comparison.
                </p>
              </div>
            </div>
            <div className="shrink-0 self-end sm:self-center">
              <span className="inline-flex items-center rounded-full border border-border bg-[var(--surface-sunken)] px-3 py-1 text-xs font-semibold text-primary tabular-nums">
                {rankedCohort.length} Ranked
              </span>
            </div>
          </section>
        )}

        {/* SUBJECT TEST CONTROLS & SPOTLIGHT */}
        {mode === "subject-test" && (
          <section className="space-y-4">
            {subjectOptions.length > 0 && (
              <div className="rounded-md border border-border bg-card p-3 shadow-xs">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Filter by Subject
                  </span>
                  <span className="text-xs font-medium text-primary tabular-nums">
                    {rankedCohort.length} Ranked Entries
                  </span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject("ALL")}
                    className={cn(
                      "cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition",
                      selectedSubject === "ALL"
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "border border-border bg-[var(--surface-sunken)] text-foreground hover:bg-muted"
                    )}
                  >
                    All Subjects
                  </button>
                  {subjectOptions.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSelectedSubject(sub)}
                      className={cn(
                        "cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition",
                        selectedSubject === sub
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "border border-border bg-[var(--surface-sunken)] text-foreground hover:bg-muted"
                      )}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Highest Subject Score vs. Peers Spotlight Grid */}
            {subjectToppers.length > 0 && (
              <div className="rounded-md border border-border bg-card p-4 shadow-xs sm:p-5">
                <div className="mb-3.5 flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <Sparkles className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-foreground sm:text-base">
                      Highest Subject Score vs. Peers
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Top #1 scorer among all peers in each subject — click to
                      filter
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {subjectToppers.slice(0, 8).map(({ subject, entry }) => {
                    const isSelected = selectedSubject === subject
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() =>
                          setSelectedSubject(isSelected ? "ALL" : subject)
                        }
                        className={cn(
                          "flex cursor-pointer flex-col justify-between rounded-md border p-3 text-left transition",
                          isSelected
                            ? "border-primary bg-primary/[0.06] ring-1 ring-primary"
                            : "border-border bg-[var(--surface-sunken)]/60 hover:bg-muted/70"
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-[11px] font-bold tracking-wide text-primary uppercase break-words">
                            {subject}
                          </span>
                          <span className="shrink-0 rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background tabular-nums">
                            #1 · {entry.score}/{entry.maxMarks}
                          </span>
                        </div>
                        <div className="mt-2 flex w-full items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-foreground">
                              {entry.studentName}
                            </p>
                            <p className="text-[10px] leading-snug break-words text-muted-foreground">
                              {entry.testTitle}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] font-semibold text-primary">
                            {isSelected ? "Viewing" : "Rank →"}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* TOP 3 PODIUM CARDS */}
        {showPodium && (
          <LeaderboardOverview
            rankings={rankedCohort}
            mode={mode}
            currentUserId={currentUserId}
            onSelectStudent={setActiveStudent}
          />
        )}

        {/* FULL MERIT LIST */}
        <section className="overflow-hidden rounded-md border border-border bg-card shadow-xs">
          <div className="flex items-center justify-between border-b border-border bg-[var(--surface-sunken)]/60 px-4 py-3.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-foreground">
                {mode === "subject-test" && selectedSubject !== "ALL"
                  ? `${selectedSubject} — Subject Merit List`
                  : showPodium
                    ? "Ranks #4 & Onwards"
                    : "Full Merit List"}
              </h3>
              <span className="text-xs font-medium text-muted-foreground">
                · Click any row for subject scorecard
              </span>
            </div>
            <div className="hidden items-center gap-6 text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:flex">
              <span className="w-48 text-left">Peer Subject High</span>
              <span className="w-24 text-right">Marks</span>
              <span className="w-20 text-right">Percent</span>
            </div>
          </div>

          {displayRows.length > 0 ? (
            <div className="divide-y divide-border/70">
              {displayRows.map((entry) => {
                const isMe = Boolean(
                  currentUserId && entry.userId === currentUserId
                )
                const best = entry.bestPeerSubject

                const rankBadgeClass =
                  entry.rank === 1
                    ? "bg-amber-500 text-white"
                    : entry.rank === 2
                      ? "bg-slate-500 text-white"
                      : entry.rank === 3
                        ? "bg-amber-700 text-white"
                        : "bg-[var(--surface-sunken)] text-foreground border border-border"

                return (
                  <div
                    key={`${entry.rank}-${entry.userId}-${entry.testSeriesId}-${entry.testId ?? "series"}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveStudent(entry)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        setActiveStudent(entry)
                      }
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col justify-between gap-2.5 px-4 py-3.5 transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:flex-row sm:items-center sm:px-6",
                      isMe
                        ? "border-l-4 border-l-primary bg-primary/[0.06] hover:bg-primary/[0.1]"
                        : "hover:bg-muted/50"
                    )}
                  >
                    {/* Left: Rank + Avatar + Name + Wrapping Paper/Series Title */}
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3 sm:items-center sm:justify-start">
                      <div className="flex min-w-0 items-start gap-3 sm:items-center">
                        <div
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums",
                            rankBadgeClass
                          )}
                        >
                          #{entry.rank}
                        </div>
                        <div
                          aria-hidden
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary"
                        >
                          {initials(entry.studentName)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold break-words text-foreground">
                              {entry.studentName}
                            </span>
                            {isMe && (
                              <span className="shrink-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                                YOU
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-snug break-words whitespace-normal text-muted-foreground">
                            {entry.testTitle}
                            {mode === "test-series" && entry.totalSubjects
                              ? ` · ${entry.subjectsCompleted ?? 1}/${entry.totalSubjects} subjects`
                              : ""}
                          </p>
                        </div>
                      </div>

                      {/* Mobile Right Score */}
                      <div className="shrink-0 text-right tabular-nums sm:hidden">
                        <div className="text-base font-extrabold text-foreground">
                          {entry.percentage.toFixed(1)}%
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {entry.score} / {entry.maxMarks}
                        </div>
                      </div>
                    </div>

                    {/* Right: Peer Subject Badge + Desktop Score & Percent */}
                    <div className="flex items-center justify-between gap-4 pl-11 sm:justify-end sm:gap-6 sm:pl-0">
                      <div className="flex sm:w-48 sm:justify-start">
                        {best && (
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-primary/20 bg-primary/[0.06] px-2.5 py-1 text-[11px] font-semibold text-primary">
                            <Star
                              className={cn(
                                "h-3 w-3 shrink-0",
                                best.peerRank === 1 ? "fill-primary" : ""
                              )}
                              aria-hidden
                            />
                            <span className="break-words whitespace-normal">
                              {best.peerRank === 1 ? "Top in " : "Best: "}
                              {best.subject} · {best.marks}/{best.maxMarks} (#
                              {best.peerRank})
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="hidden w-24 text-right tabular-nums sm:block">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {entry.score} / {entry.maxMarks}
                        </span>
                      </div>

                      <div className="hidden w-20 text-right tabular-nums sm:block">
                        <span className="text-base font-extrabold text-foreground">
                          {entry.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="px-4 py-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-[var(--surface-sunken)] text-primary">
                <Search className="h-6 w-6" aria-hidden />
              </div>
              <p className="text-sm font-bold text-foreground">
                No students match your filter
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try clearing the search box or resetting your filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 cursor-pointer rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      </div>

      {/* STICKY BOTTOM "YOUR RANK" SUMMARY BAR */}
      {myEntry && (
        <div className="ui-ink-surface fixed inset-x-0 bottom-0 z-30 border-t border-white/15 shadow-[0_-8px_24px_rgba(15,41,66,0.22)]">
          <div className="ui-page flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
                <span className="text-[10px] leading-none font-semibold tracking-wider text-blue-100 uppercase">
                  Rank
                </span>
                <span className="mt-0.5 text-base leading-tight font-extrabold tabular-nums">
                  #{myEntry.rank}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-white">
                    {myEntry.studentName}
                  </span>
                  <span className="shrink-0 rounded-full border border-blue-300/30 bg-blue-400/20 px-2 py-0.5 text-[10px] font-bold tracking-wide text-blue-200 uppercase">
                    You
                  </span>
                </div>
                {myEntry.bestPeerSubject && (
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-300">
                    <Star
                      className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400"
                      aria-hidden
                    />
                    <span className="truncate">
                      Highest vs. Peers:{" "}
                      <strong className="text-white">
                        {myEntry.bestPeerSubject.subject}{" "}
                        {myEntry.bestPeerSubject.marks}/
                        {myEntry.bestPeerSubject.maxMarks}
                      </strong>{" "}
                      (#{myEntry.bestPeerSubject.peerRank})
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              <div className="text-right tabular-nums">
                <div className="text-base leading-tight font-extrabold text-white sm:text-lg">
                  {myEntry.percentage.toFixed(1)}%
                </div>
                <div className="text-[11px] text-slate-300">
                  {myEntry.score} / {myEntry.maxMarks} Marks
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStudent(myEntry)}
                className="flex cursor-pointer items-center gap-1.5 rounded-md bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-xs transition hover:bg-slate-100"
              >
                <span>My Scorecard</span>
                <ChevronRight className="h-3.5 w-3.5 text-primary" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT SUBJECT BREAKDOWN SLIDE-OVER DRAWER */}
      <LeaderboardScorecardDrawer
        student={activeStudent}
        totalRanked={rankedCohort.length}
        onClose={() => setActiveStudent(null)}
      />
    </div>
  )
}
