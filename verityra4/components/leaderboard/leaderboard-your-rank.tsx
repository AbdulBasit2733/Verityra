"use client"

import { Award, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { LeaderboardEntry } from "@/lib/leaderboard-ranking"

export function LeaderboardYourRank({
  isAuthenticated,
  entry,
  onViewDetails,
}: {
  isAuthenticated: boolean
  entry: LeaderboardEntry | null
  onViewDetails: (entry: LeaderboardEntry) => void
}) {
  if (!isAuthenticated) return null

  if (!entry) {
    return (
      <div className="flex items-center gap-2.5 border-l-2 border-border pl-3 text-xs text-muted-foreground">
        <UserCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <span>
          Your Rank: No published result is available for the current
          selection.
        </span>
      </div>
    )
  }

  return (
    <>
      {/* Desktop inline highlight strip (no heavy card border) */}
      <div className="hidden items-center justify-between gap-4 rounded-r-lg border-l-4 border-l-primary bg-primary/[0.05] px-4 py-3 md:flex">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-md bg-primary px-2.5 text-sm font-extrabold text-primary-foreground tabular-nums">
            #{entry.rank}
          </span>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold tracking-wider text-primary uppercase">
                Your Rank
              </span>
              {entry.bestPeerSubject && (
                <Badge variant="secondary" className="gap-1 text-[10px]">
                  <Award className="h-3 w-3 text-primary" aria-hidden />
                  {entry.bestPeerSubject.peerRank === 1
                    ? `Top in ${entry.bestPeerSubject.subject} · Rank #1`
                    : `Best Subject Rank · ${entry.bestPeerSubject.subject} #${entry.bestPeerSubject.peerRank}`}
                </Badge>
              )}
            </div>
            <p className="text-sm font-semibold break-words text-foreground">
              {entry.studentName} · {entry.title}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <div className="text-right tabular-nums">
            <p className="text-base font-extrabold text-foreground">
              {entry.percentage.toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground">
              {entry.score} / {entry.maxMarks} Marks
            </p>
          </div>
          {entry.subjectDetails && entry.subjectDetails.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onViewDetails(entry)}
            >
              View Breakdown
            </Button>
          )}
        </div>
      </div>

      {/* Mobile compact sticky bottom bar */}
      <div className="fixed inset-x-3 bottom-3 z-20 rounded-xl border border-primary/35 bg-card/95 p-3 shadow-lg backdrop-blur-sm md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-md bg-primary px-2 text-xs font-extrabold text-primary-foreground tabular-nums">
              #{entry.rank}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wide text-primary uppercase">
                Your Rank
              </p>
              <p className="truncate text-xs font-semibold text-foreground">
                {entry.score}/{entry.maxMarks} ({entry.percentage.toFixed(1)}%)
              </p>
            </div>
          </div>
          {entry.subjectDetails && entry.subjectDetails.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => onViewDetails(entry)}
              className="shrink-0 text-xs"
            >
              Details
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
