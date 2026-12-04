"use client"

import { Star } from "lucide-react"
import type { LeaderboardEntry, LeaderboardMode } from "@/lib/leaderboard-ranking"
import { cn } from "@/lib/utils"
import { initials } from "./leader-board-parts"

export function LeaderboardOverview({
  rankings,
  mode = "test-series",
  currentUserId,
  onSelectStudent,
}: {
  rankings: LeaderboardEntry[]
  mode?: LeaderboardMode
  currentUserId?: string
  onSelectStudent?: (entry: LeaderboardEntry) => void
}) {
  const top = rankings.slice(0, 3)
  if (top.length < 3) return null

  return (
    <section aria-label="Top three rankings">
      <ol className="grid grid-cols-1 items-end gap-3.5 md:grid-cols-3">
        {top.map((entry) => (
          <PodiumCard
            key={`${entry.rank}-${entry.userId}-${entry.testTitle}`}
            entry={entry}
            mode={mode}
            isMe={Boolean(currentUserId && entry.userId === currentUserId)}
            onSelect={() => onSelectStudent?.(entry)}
          />
        ))}
      </ol>
    </section>
  )
}

function PodiumCard({
  entry,
  mode,
  isMe,
  onSelect,
}: {
  entry: LeaderboardEntry
  mode: LeaderboardMode
  isMe: boolean
  onSelect: () => void
}) {
  const first = entry.rank === 1
  const second = entry.rank === 2

  const orderClass = first
    ? "order-1 md:order-2 md:pb-6"
    : second
      ? "order-2 md:order-1"
      : "order-3 md:order-3"

  const borderClass = first
    ? "border-amber-400/70 ring-1 ring-amber-400/30 shadow-md"
    : second
      ? "border-border shadow-xs"
      : "border-amber-700/30 shadow-xs"

  const badgeClass = first
    ? "bg-amber-500 text-white"
    : second
      ? "bg-slate-500 text-white"
      : "bg-amber-700 text-white"

  const avatarClass = first
    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/40"
    : second
      ? "bg-muted text-foreground border-border"
      : "bg-amber-700/10 text-amber-800 dark:text-amber-300 border-amber-700/30"

  const best = entry.bestPeerSubject

  return (
    <li className={cn("min-w-0", orderClass)}>
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onSelect()
          }
        }}
        className={cn(
          "flex h-full cursor-pointer flex-col justify-between rounded-md border bg-card p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          borderClass
        )}
      >
        <div>
          {/* Top row: Rank pill + YOU badge */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums",
                badgeClass
              )}
            >
              {first ? "★ " : ""}#{entry.rank}
            </span>
            <div className="flex items-center gap-1.5">
              {isMe && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                  YOU
                </span>
              )}
              {mode === "test-series" && entry.totalSubjects ? (
                <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                  {entry.subjectsCompleted ?? 1}/{entry.totalSubjects} subjects
                </span>
              ) : (
                <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                  Attempt {entry.attemptNumber}
                </span>
              )}
            </div>
          </div>

          {/* Avatar + Name + Wrapping Paper/Series Title */}
          <div className="flex items-start gap-3">
            <div
              aria-hidden
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border text-sm font-bold",
                avatarClass
              )}
            >
              {initials(entry.studentName)}
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <h3 className="text-sm font-bold leading-snug break-words whitespace-normal text-foreground">
                {entry.studentName}
              </h3>
              <p className="text-xs leading-snug break-words whitespace-normal text-muted-foreground">
                {entry.testTitle}
              </p>
            </div>
          </div>
        </div>

        {/* Score & Peer Badge Footer */}
        <div className="mt-3.5 space-y-2.5 border-t border-border/70 pt-3">
          <div className="flex items-baseline justify-between gap-2 tabular-nums">
            <span className="text-xs font-medium text-muted-foreground">
              {entry.score} / {entry.maxMarks} Marks
            </span>
            <span className="text-xl font-extrabold text-foreground">
              {entry.percentage.toFixed(1)}%
            </span>
          </div>

          {best && (
            <div className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-primary/25 bg-primary/[0.06] px-2.5 py-1 text-[11px] font-semibold text-primary">
              <Star
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  best.peerRank === 1
                    ? "fill-primary text-primary"
                    : "text-primary"
                )}
                aria-hidden
              />
              <span className="leading-snug break-words whitespace-normal">
                {best.peerRank === 1 ? "Top in " : "Best vs. Peers: "}
                {best.subject}:{" "}
                <span className="font-bold tabular-nums">
                  {best.marks}/{best.maxMarks}
                </span>{" "}
                (#{best.peerRank})
              </span>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}
