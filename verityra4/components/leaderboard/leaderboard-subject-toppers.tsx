"use client"

import { ArrowRight, Award, BookOpen } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { LeaderboardEntry } from "@/lib/leaderboard-ranking"

export function LeaderboardSubjectToppers({
  entries,
  onSelectTest,
}: {
  entries: LeaderboardEntry[]
  onSelectTest: (subject: string, testId?: string) => void
}) {
  const toppers = (() => {
    const byTest = new Map<string, LeaderboardEntry>()
    for (const entry of entries) {
      const key = entry.testId ?? entry.title
      const current = byTest.get(key)
      if (
        !current ||
        entry.percentage > current.percentage ||
        (entry.percentage === current.percentage && entry.score > current.score)
      ) {
        byTest.set(key, entry)
      }
    }
    return Array.from(byTest.values()).slice(0, 8)
  })()

  if (toppers.length === 0) return null

  return (
    <section aria-label="Subject Toppers" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4.5 w-4.5 text-primary" aria-hidden />
          <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
            Subject Toppers
          </h2>
        </div>
        <span className="text-xs text-muted-foreground">
          Click a subject test to view full rankings
        </span>
      </div>

      <div className="divide-y divide-[#DCE7FA] overflow-hidden rounded-xl border border-[#DCE7FA] bg-white dark:divide-border dark:border-border dark:bg-card">
        {toppers.map((entry) => (
          <button
            key={entry.testId ?? entry.title}
            type="button"
            onClick={() =>
              onSelectTest(entry.subject ?? "ALL", entry.testId ?? "ALL")
            }
            className="group flex w-full cursor-pointer flex-col justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-200 hover:bg-[#F1F6FF]/80 focus-visible:bg-[#F1F6FF] focus-visible:outline-none sm:flex-row sm:items-center sm:px-5 dark:hover:bg-muted/50"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>{entry.subject || "Subject Test"}</span>
                </span>
                <Badge
                  variant="secondary"
                  className="text-[10px] font-semibold tabular-nums"
                >
                  #1 · {entry.percentage.toFixed(1)}%
                </Badge>
              </div>
              <p className="text-sm font-semibold leading-snug break-words whitespace-normal text-foreground">
                {entry.title}
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
              <div className="text-left sm:text-right">
                <p className="text-sm font-bold text-foreground">
                  {entry.studentName}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {entry.score} / {entry.maxMarks} Marks
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:group-hover:translate-x-0"
                aria-hidden
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
