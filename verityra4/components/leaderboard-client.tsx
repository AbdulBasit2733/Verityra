"use client"

import { useMemo, useState } from "react"
import { BookOpen, Layers, Trophy } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type {
  LeaderboardBoards,
  LeaderboardEntry,
  LeaderboardMode,
} from "@/lib/leaderboard-ranking"
import { LeaderboardOverview } from "./leaderboard-overview"
import { LeaderboardTable } from "./leaderboard-table"

export type { LeaderboardEntry, LeaderboardMode, LeaderboardBoards }

export function LeaderboardClient({
  boards,
  rankings,
}: {
  boards?: LeaderboardBoards
  rankings?: LeaderboardEntry[]
}) {
  const [mode, setMode] = useState<LeaderboardMode>("test-series")
  const [selectedTitle, setSelectedTitle] = useState<string>("ALL")

  const baseEntries = useMemo(() => {
    if (boards) {
      return mode === "test-series"
        ? boards.testSeriesRankings
        : boards.subjectTestRankings
    }
    return rankings ?? []
  }, [boards, rankings, mode])

  const filterOptions = useMemo(() => {
    const titles = new Set<string>()
    for (const item of baseEntries) {
      if (item.testTitle) titles.add(item.testTitle)
    }
    return Array.from(titles).sort((a, b) => a.localeCompare(b))
  }, [baseEntries])

  const activeEntries = useMemo(() => {
    const filtered =
      selectedTitle === "ALL"
        ? baseEntries
        : baseEntries.filter((item) => item.testTitle === selectedTitle)

    return [...filtered]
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
  }, [baseEntries, selectedTitle])

  const handleModeChange = (nextMode: LeaderboardMode) => {
    setMode(nextMode)
    setSelectedTitle("ALL")
  }

  const hasAnyData = boards
    ? boards.testSeriesRankings.length > 0 ||
      boards.subjectTestRankings.length > 0
    : (rankings?.length ?? 0) > 0

  if (!hasAnyData) {
    return (
      <div className="ui-panel-flat mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-[var(--surface-sunken)] text-[var(--brand-sapphire)]">
          <Trophy className="h-6 w-6" aria-hidden />
        </span>
        <p className="text-lg font-bold text-foreground">No rankings yet</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Rankings appear here once evaluations are finalized and published.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {boards && (
        <section
          aria-label="Leaderboard ranking mode and filter"
          className="flex flex-col gap-4 rounded-md border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="space-y-2">
            <div
              role="group"
              aria-label="Ranking basis"
              className="inline-flex w-full rounded-md border border-border bg-[var(--surface-sunken)] p-1 sm:w-auto"
            >
              <button
                type="button"
                aria-pressed={mode === "test-series"}
                onClick={() => handleModeChange("test-series")}
                className={cn(
                  "inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-initial sm:text-sm",
                  mode === "test-series"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Layers className="h-4 w-4 shrink-0" aria-hidden />
                <span>Test series</span>
              </button>
              <button
                type="button"
                aria-pressed={mode === "subject-test"}
                onClick={() => handleModeChange("subject-test")}
                className={cn(
                  "inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-initial sm:text-sm",
                  mode === "subject-test"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
                <span>Subject test</span>
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {mode === "test-series"
                ? "Ranked by total obtained marks divided by total subject test marks in the series."
                : "Ranked by best evaluated score on each individual subject test."}
            </p>
          </div>

          {filterOptions.length > 0 && (
            <div className="w-full sm:w-80">
              <Select
                value={selectedTitle}
                onValueChange={(value) => setSelectedTitle(value || "ALL")}
              >
                <SelectTrigger
                  aria-label={
                    mode === "test-series"
                      ? "Filter by test series"
                      : "Filter by subject test"
                  }
                  className="h-11 w-full bg-background text-left"
                >
                  <SelectValue
                    placeholder={
                      mode === "test-series"
                        ? "All test series"
                        : "All subject tests"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    {mode === "test-series"
                      ? "All test series"
                      : "All subject tests"}
                  </SelectItem>
                  {filterOptions.map((title) => (
                    <SelectItem key={title} value={title}>
                      {title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </section>
      )}

      {activeEntries.length === 0 ? (
        <div className="ui-panel-flat mx-auto flex max-w-lg flex-col items-center gap-2 px-6 py-12 text-center">
          <p className="text-base font-bold text-foreground">
            No published results for this selection
          </p>
          <p className="text-sm text-muted-foreground">
            Switch between Test series and Subject test or choose another paper.
          </p>
        </div>
      ) : (
        <>
          <LeaderboardOverview rankings={activeEntries} mode={mode} />
          <LeaderboardTable rankings={activeEntries} mode={mode} />
        </>
      )}
    </div>
  )
}
