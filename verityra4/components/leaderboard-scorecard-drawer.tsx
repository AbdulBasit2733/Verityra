"use client"

import { useEffect } from "react"
import { Star, X } from "lucide-react"
import type { LeaderboardEntry } from "@/lib/leaderboard-ranking"
import { cn } from "@/lib/utils"
import { initials } from "./leader-board-parts"

export function LeaderboardScorecardDrawer({
  student,
  totalRanked,
  onClose,
}: {
  student: LeaderboardEntry | null
  totalRanked: number
  onClose: () => void
}) {
  useEffect(() => {
    if (!student) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [student, onClose])

  if (!student) return null

  const details = student.subjectDetails ?? []
  const best = student.bestPeerSubject

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${student.studentName} subject scorecard`}
      className="fixed inset-0 z-50"
    >
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />
      <div className="pointer-events-none relative flex h-full items-end sm:items-stretch sm:justify-end">
        <div className="pointer-events-auto flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-xl border-t border-border bg-card shadow-xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-xl sm:border-t-0 sm:border-l">
          {/* Header */}
          <div className="ui-ink-surface flex shrink-0 items-center justify-between gap-3 px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/20 bg-primary text-sm font-bold text-primary-foreground">
                {initials(student.studentName)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold break-words text-white">
                    {student.studentName}
                  </h3>
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground tabular-nums">
                    Rank #{student.rank}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-snug break-words text-slate-300">
                  {student.standard ? `${student.standard} · ` : ""}
                  {student.testSeriesTitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close scorecard"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-[var(--surface-sunken)]/50 p-5">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-border bg-card p-3.5">
                <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Total Score
                </span>
                <div className="mt-1 text-xl font-extrabold text-foreground tabular-nums">
                  {student.score}{" "}
                  <span className="text-xs font-semibold text-muted-foreground">
                    / {student.maxMarks}
                  </span>
                </div>
              </div>
              <div className="rounded-md border border-border bg-card p-3.5">
                <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Percentage
                </span>
                <div className="mt-1 text-xl font-extrabold text-primary tabular-nums">
                  {student.percentage.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Strongest Subject vs Peers */}
            {best && (
              <div className="ui-ink-surface rounded-md p-4">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-blue-200 uppercase">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
                  <span>Strongest Subject vs. Peers</span>
                </div>
                <p className="mt-1.5 text-sm font-bold break-words text-white">
                  {best.label} — {best.marks}/{best.maxMarks} (Rank #{best.peerRank} of{" "}
                  {totalRanked})
                </p>
                <p className="mt-1 text-xs text-slate-300 tabular-nums">
                  Cohort average: {best.cohortAvg} (
                  <span className="font-semibold text-white">
                    {best.diffFromAvg >= 0
                      ? `+${best.diffFromAvg}`
                      : best.diffFromAvg}{" "}
                    marks
                  </span>
                  )
                </p>
              </div>
            )}

            {/* Subject-wise Breakdown */}
            {details.length > 0 && (
              <div>
                <h4 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  Subject-Wise Marks &amp; Peer Rank
                </h4>
                <div className="space-y-2.5">
                  {details.map((sub) => {
                    const isBest = best?.testId === sub.testId
                    const isTopper = sub.peerRank === 1
                    const fillWidth =
                      sub.maxMarks > 0
                        ? Math.min(100, Math.max(0, (sub.marks / sub.maxMarks) * 100))
                        : 0
                    return (
                      <div
                        key={sub.testId}
                        className={cn(
                          "rounded-md border bg-card p-3.5",
                          isBest
                            ? "border-primary ring-1 ring-primary/25"
                            : "border-border"
                        )}
                      >
                        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-xs font-bold leading-snug break-words text-foreground">
                              {sub.label}
                            </p>
                            {isTopper ? (
                              <span className="inline-block rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                                #1 Highest vs. Peers
                              </span>
                            ) : isBest ? (
                              <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                Best Rank (#{sub.peerRank})
                              </span>
                            ) : (
                              <span className="inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground tabular-nums">
                                Peer Rank #{sub.peerRank}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-sm font-extrabold text-foreground tabular-nums">
                            {sub.marks}
                            <span className="text-xs font-medium text-muted-foreground">
                              /{sub.maxMarks}
                            </span>
                          </span>
                        </div>

                        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-sunken)]">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              isBest ? "bg-primary" : "bg-primary/75"
                            )}
                            style={{ width: `${fillWidth}%` }}
                          />
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                          <span>
                            Cohort Avg:{" "}
                            <strong className="text-foreground">{sub.cohortAvg}</strong>
                          </span>
                          <span
                            className={cn(
                              "font-semibold",
                              sub.diffFromAvg >= 0
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            )}
                          >
                            {sub.diffFromAvg >= 0
                              ? `+${sub.diffFromAvg}`
                              : sub.diffFromAvg}{" "}
                            vs. avg
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
