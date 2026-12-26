"use client"

import { useMemo, useState } from "react"
import { useSession } from "next-auth/react"
import { Award, BookOpen, Info, Layers, Trophy } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { Toggle } from "@/components/ui/toggle"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type {
  LeaderboardBoards,
  LeaderboardEntry,
  LeaderboardMode,
} from "@/lib/leaderboard-ranking"
import { cn } from "@/lib/utils"
import { RankChip, ScoreBar, initials } from "./leader-board-parts"
import { LeaderboardOverview } from "./leaderboard-overview"
import {
  LeaderboardFilters,
  type LeaderboardFilterState,
} from "./leaderboard/leaderboard-filters"
import { LeaderboardStudentDetails } from "./leaderboard/leaderboard-student-details"
import { LeaderboardSubjectToppers } from "./leaderboard/leaderboard-subject-toppers"
import { LeaderboardYourRank } from "./leaderboard/leaderboard-your-rank"

export type { LeaderboardEntry, LeaderboardMode, LeaderboardBoards }

const INITIAL_FILTERS: LeaderboardFilterState = {
  standard: "ALL",
  stream: "ALL",
  seriesId: "ALL",
  subject: "ALL",
  testId: "ALL",
}

export function LeaderboardClient({
  boards,
  rankings,
}: {
  boards?: LeaderboardBoards
  rankings?: LeaderboardEntry[]
}) {
  const { data: session, status: sessionStatus } = useSession()
  const isAuthenticated =
    sessionStatus === "authenticated" && Boolean(session?.user?.id)
  const currentUserId = session?.user?.id

  const [mode, setMode] = useState<LeaderboardMode>("test-series")
  const [filters, setFilters] =
    useState<LeaderboardFilterState>(INITIAL_FILTERS)
  const [selectedStudent, setSelectedStudent] =
    useState<LeaderboardEntry | null>(null)

  const baseEntries = useMemo(() => {
    if (boards) {
      return mode === "test-series"
        ? boards.testSeriesRankings
        : boards.subjectTestRankings
    }
    return rankings ?? []
  }, [boards, rankings, mode])

  const standards = useMemo(
    () =>
      Array.from(
        new Set(
          baseEntries
            .map((e) => e.standard)
            .filter((v): v is string => Boolean(v))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [baseEntries]
  )

  const standardScoped = useMemo(
    () =>
      filters.standard === "ALL"
        ? baseEntries
        : baseEntries.filter((e) => e.standard === filters.standard),
    [baseEntries, filters.standard]
  )

  const streams = useMemo(
    () =>
      Array.from(
        new Set(
          standardScoped
            .map((e) => e.stream)
            .filter((v): v is string => Boolean(v))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [standardScoped]
  )

  const streamScoped = useMemo(
    () =>
      mode === "test-series" && filters.stream !== "ALL"
        ? standardScoped.filter((e) => e.stream === filters.stream)
        : standardScoped,
    [standardScoped, mode, filters.stream]
  )

  const seriesOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const e of streamScoped) {
      if (e.testSeriesId && e.testSeriesTitle) {
        map.set(e.testSeriesId, e.testSeriesTitle)
      }
    }
    return Array.from(map.entries())
      .map(([id, title]) => ({ id, title }))
      .sort((a, b) => a.title.localeCompare(b.title))
  }, [streamScoped])

  const subjects = useMemo(
    () =>
      Array.from(
        new Set(
          standardScoped
            .map((e) => e.subject)
            .filter((v): v is string => Boolean(v))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [standardScoped]
  )

  const subjectScoped = useMemo(
    () =>
      mode === "subject-test" && filters.subject !== "ALL"
        ? standardScoped.filter((e) => e.subject === filters.subject)
        : standardScoped,
    [standardScoped, mode, filters.subject]
  )

  const testOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const e of subjectScoped) {
      if (e.testId) map.set(e.testId, e.title)
    }
    return Array.from(map.entries())
      .map(([id, title]) => ({ id, title }))
      .sort((a, b) => a.title.localeCompare(b.title))
  }, [subjectScoped])

  const activeEntries = useMemo(() => {
    let list = mode === "test-series" ? streamScoped : subjectScoped

    if (mode === "test-series" && filters.seriesId !== "ALL") {
      list = list.filter((e) => e.testSeriesId === filters.seriesId)
    }
    if (mode === "subject-test" && filters.testId !== "ALL") {
      list = list.filter((e) => e.testId === filters.testId)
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
  }, [mode, streamScoped, subjectScoped, filters.seriesId, filters.testId])

  const myEntry = useMemo(
    () =>
      currentUserId
        ? (activeEntries.find((e) => e.userId === currentUserId) ?? null)
        : null,
    [activeEntries, currentUserId]
  )

  const activeContextTitle = useMemo(() => {
    if (mode === "test-series") {
      if (filters.seriesId !== "ALL") {
        return (
          seriesOptions.find((s) => s.id === filters.seriesId)?.title ??
          "Test Series Rankings"
        )
      }
      return "Test series rankings"
    }
    if (filters.testId !== "ALL") {
      return (
        testOptions.find((t) => t.id === filters.testId)?.title ??
        "Subject Test Rankings"
      )
    }
    if (filters.subject !== "ALL") {
      return `${filters.subject} — Subject Toppers`
    }
    return "Subject test rankings"
  }, [mode, filters, seriesOptions, testOptions])

  const selectedContextMeta = useMemo(() => {
    const sample = activeEntries[0]
    if (!sample) return null
    return {
      standard:
        filters.standard !== "ALL"
          ? filters.standard
          : activeEntries.every((row) => row.standard === sample.standard)
            ? sample.standard
            : undefined,
      stream:
        filters.stream !== "ALL"
          ? filters.stream
          : activeEntries.every((row) => row.stream === sample.stream)
            ? sample.stream
            : undefined,
      subjectCount:
        filters.seriesId !== "ALL" ? sample.subjectCount : undefined,
      maxMarks:
        (mode === "test-series" && filters.seriesId !== "ALL") ||
        (mode === "subject-test" && filters.testId !== "ALL")
          ? sample.maxMarks
          : undefined,
    }
  }, [activeEntries, filters, mode])

  const columns = useMemo<DataTableColumn<LeaderboardEntry>[]>(
    () => [
      {
        id: "rank",
        header: "Rank",
        sortable: true,
        sortAccessor: (r) => r.rank,
        className: "w-20",
        cell: (r) => <RankChip rank={r.rank} />,
      },
      {
        id: "student",
        header: "Student",
        sortable: true,
        sortAccessor: (r) => r.studentName,
        searchAccessor: (r) =>
          `${r.studentName} ${r.title} ${r.subject ?? ""} ${r.standard ?? ""}`,
        cell: (r) => {
          const isMe = Boolean(currentUserId && r.userId === currentUserId)
          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 shrink-0 border border-border">
                <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                  {initials(r.studentName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold break-words whitespace-normal text-foreground">
                    {r.studentName}
                  </span>
                  {isMe && (
                    <Badge variant="default" className="text-[10px]">
                      You
                    </Badge>
                  )}
                </div>
                <p className="text-xs leading-snug break-words whitespace-normal text-muted-foreground">
                  {r.title}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        id: "score",
        header: "Total Marks",
        sortable: true,
        sortAccessor: (r) => r.score,
        className: "w-32 tabular-nums",
        cell: (r) => (
          <span className="font-bold text-foreground">
            {r.score}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {r.maxMarks}
            </span>
          </span>
        ),
      },
      {
        id: "percentage",
        header: "Percentage",
        sortable: true,
        sortAccessor: (r) => r.percentage,
        className: "w-40",
        cell: (r) => (
          <div className="space-y-1.5 tabular-nums">
            <div className="text-xs font-semibold text-foreground">
              {r.percentage.toFixed(1)}%
            </div>
            <ScoreBar value={r.percentage} />
          </div>
        ),
      },
      {
        id: "achievement",
        header: "Subject Achievement",
        cell: (r) =>
          r.bestPeerSubject ? (
            <Badge
              variant="secondary"
              className="gap-1 text-[11px] font-medium whitespace-normal"
            >
              <Award className="h-3 w-3 shrink-0 text-primary" aria-hidden />
              <span>
                {r.bestPeerSubject.peerRank === 1
                  ? `Top in ${r.bestPeerSubject.subject} · #1`
                  : `${r.bestPeerSubject.subject} · #${r.bestPeerSubject.peerRank}`}
              </span>
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "details",
        header: "Details",
        className: "w-24",
        cell: (r) =>
          r.subjectDetails && r.subjectDetails.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedStudent(r)}
              className="text-xs font-semibold text-primary hover:text-primary"
            >
              View
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    ],
    [currentUserId]
  )

  const handleModeChange = (nextMode: LeaderboardMode) => {
    if (nextMode === mode) return
    setMode(nextMode)
    setFilters(INITIAL_FILTERS)
  }

  const hasAnyData = boards
    ? boards.testSeriesRankings.length > 0 ||
      boards.subjectTestRankings.length > 0
    : (rankings?.length ?? 0) > 0

  if (!hasAnyData) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center dark:border-border dark:bg-card">
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary">
          <Trophy className="h-6 w-6" aria-hidden />
        </span>
        <p className="text-lg font-bold text-foreground">
          No published results yet
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Rankings appear here once evaluations are finalized and published.
        </p>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div
        className={cn(
          "space-y-6",
          isAuthenticated && myEntry ? "pb-20 md:pb-0" : ""
        )}
      >
        {/* Clean Toolbar: Mode Toggle Switcher + Dependent Select Dropdowns */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {boards && (
            <div
              role="group"
              aria-label="Leaderboard mode"
              className="inline-flex w-full shrink-0 items-center gap-1 rounded-lg border border-border bg-card p-1 sm:w-auto dark:border-border dark:bg-card"
            >
              <Toggle
                pressed={mode === "test-series"}
                onPressedChange={() => handleModeChange("test-series")}
                className="min-h-11 flex-1 gap-2 rounded-lg px-2 text-xs font-semibold transition-colors duration-200 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:shadow-xs sm:flex-initial sm:px-4 sm:text-sm"
              >
                <Layers className="h-4 w-4 shrink-0" aria-hidden />
                <span>Test Series</span>
              </Toggle>
              <Toggle
                pressed={mode === "subject-test"}
                onPressedChange={() => handleModeChange("subject-test")}
                className="min-h-11 flex-1 gap-2 rounded-lg px-2 text-xs font-semibold transition-colors duration-200 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:shadow-xs sm:flex-initial sm:px-4 sm:text-sm"
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
                <span>Subject Test</span>
              </Toggle>
            </div>
          )}

          <div className="flex-1 lg:flex lg:justify-end">
            <LeaderboardFilters
              mode={mode}
              state={filters}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
              standards={standards}
              streams={streams}
              seriesOptions={seriesOptions}
              subjects={subjects}
              testOptions={testOptions}
            />
          </div>
        </div>

        {/* Mode Content with smooth entrance animation */}
        <div
          key={mode}
          className="animate-in space-y-6 duration-300 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
        >
          {/* Context Heading & Ranking Formula Tooltip */}
          <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-center dark:border-border">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  {activeContextTitle}
                </h2>
                {mode === "test-series" && (
                  <Tooltip>
                    <TooltipTrigger
                      aria-label="How overall percentage is calculated"
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <Info className="h-4 w-4" aria-hidden />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs">
                      Overall Percentage = Total Obtained Marks / Total Maximum
                      Marks × 100
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {selectedContextMeta?.standard && (
                  <Badge variant="outline">
                    {selectedContextMeta.standard}
                  </Badge>
                )}
                {selectedContextMeta?.stream && (
                  <Badge variant="outline">{selectedContextMeta.stream}</Badge>
                )}
                {selectedContextMeta?.subjectCount && (
                  <span>{selectedContextMeta.subjectCount} subjects</span>
                )}
                {selectedContextMeta?.maxMarks && (
                  <span className="tabular-nums">
                    Max Marks: {selectedContextMeta.maxMarks}
                  </span>
                )}
                <span className="tabular-nums">
                  {activeEntries.length} ranked{" "}
                  {activeEntries.length === 1 ? "entry" : "entries"}
                </span>
              </div>
            </div>
          </div>

          {/* Logged-in Student Summary */}
          <LeaderboardYourRank
            isAuthenticated={isAuthenticated}
            entry={myEntry}
            onViewDetails={setSelectedStudent}
          />

          {activeEntries.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/70 px-6 py-14 text-center dark:border-border dark:bg-card/50">
              <p className="text-base font-bold text-foreground">
                No matching results
              </p>
              <p className="text-sm text-muted-foreground">
                No ranked students match your current filter selection.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFilters(INITIAL_FILTERS)}
              >
                Reset filters
              </Button>
            </div>
          ) : mode === "subject-test" && filters.testId === "ALL" ? (
            <LeaderboardSubjectToppers
              entries={subjectScoped}
              onSelectTest={(subject, testId) =>
                setFilters((prev) => ({
                  ...prev,
                  subject: subject || "ALL",
                  testId: testId || "ALL",
                }))
              }
            />
          ) : (
            <>
              {/* Top Three Performers Podium */}
              {activeEntries.length > 3 && (
                <LeaderboardOverview
                  rankings={activeEntries}
                  currentUserId={currentUserId}
                  onSelectStudent={setSelectedStudent}
                />
              )}

              {/* Ranked Student List */}
              <DataTable
                key={`${mode}-${filters.standard}-${filters.stream}-${filters.seriesId}-${filters.subject}-${filters.testId}`}
                data={activeEntries}
                columns={columns}
                keyExtractor={(r) =>
                  `${mode}-${r.rank}-${r.userId}-${r.title}-${r.submittedAt}`
                }
                searchPlaceholder="Search student by name..."
                defaultSortColumn="rank"
                defaultSortDirection="asc"
                showSerialNumber={false}
                emptyTitle="No matching students"
                emptyDescription="Try adjusting your search query."
                className="border-border bg-card dark:border-border dark:bg-card"
                renderCard={(r) => {
                  const isMe = Boolean(
                    currentUserId && r.userId === currentUserId
                  )
                  return (
                    <div
                      className={cn(
                        "space-y-3 rounded-xl border border-border bg-card p-4 transition-colors dark:border-border dark:bg-card",
                        isMe && "border-primary/50 bg-primary/[0.03]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <RankChip rank={r.rank} />
                          <Avatar className="h-9 w-9 shrink-0 border border-border">
                            <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                              {initials(r.studentName)}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isMe && (
                            <Badge variant="default" className="text-[10px]">
                              You
                            </Badge>
                          )}
                          <Badge
                            variant={r.rank === 1 ? "default" : "secondary"}
                            className="text-xs tabular-nums"
                          >
                            {r.percentage.toFixed(1)}%
                          </Badge>
                        </div>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <p className="text-base leading-snug font-bold break-words whitespace-normal text-foreground">
                          {r.studentName}
                        </p>
                        <p className="text-xs leading-relaxed break-words whitespace-normal text-muted-foreground">
                          {r.title}
                        </p>
                      </div>

                      {r.bestPeerSubject && (
                        <Badge
                          variant="secondary"
                          className="gap-1 text-[11px] font-medium whitespace-normal"
                        >
                          <Award
                            className="h-3 w-3 shrink-0 text-primary"
                            aria-hidden
                          />
                          <span>
                            {r.bestPeerSubject.peerRank === 1
                              ? `Top in ${r.bestPeerSubject.subject} · #1`
                              : `${r.bestPeerSubject.subject} · #${r.bestPeerSubject.peerRank}`}
                          </span>
                        </Badge>
                      )}

                      <div className="space-y-2 border-t border-border/70 pt-3">
                        <div className="flex items-center justify-between gap-2 tabular-nums">
                          <span className="text-xs font-medium text-muted-foreground">
                            Marks:{" "}
                            <strong className="text-foreground">
                              {r.score}
                            </strong>{" "}
                            / {r.maxMarks}
                          </span>
                          {r.subjectDetails && r.subjectDetails.length > 0 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedStudent(r)}
                              className="h-7 px-2 text-xs font-semibold text-primary"
                            >
                              Details
                            </Button>
                          )}
                        </div>
                        <ScoreBar value={r.percentage} />
                      </div>
                    </div>
                  )
                }}
              />
            </>
          )}
        </div>

        {/* Student Performance Breakdown Dialog / Mobile Drawer */}
        <LeaderboardStudentDetails
          student={selectedStudent}
          onOpenChange={(open) => {
            if (!open) setSelectedStudent(null)
          }}
        />
      </div>
    </TooltipProvider>
  )
}
