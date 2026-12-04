"use client"

import { Award, Trophy } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { LeaderboardEntry } from "@/lib/leaderboard-ranking"
import { cn } from "@/lib/utils"
import { ScoreBar, initials } from "./leader-board-parts"

export function LeaderboardOverview({
  rankings,
  currentUserId,
  onSelectStudent,
}: {
  rankings: LeaderboardEntry[]
  currentUserId?: string
  onSelectStudent?: (entry: LeaderboardEntry) => void
}) {
  const top = rankings.slice(0, 3)
  if (top.length === 0) return null

  const gridColsClass =
    top.length === 1
      ? "grid-cols-1 max-w-md"
      : top.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3"

  return (
    <section aria-label="Top three performers">
      <ol className={cn("grid items-stretch gap-4", gridColsClass)}>
        {top.map((entry) => {
          const first = entry.rank === 1
          const second = entry.rank === 2
          const third = entry.rank === 3
          const isMe = Boolean(currentUserId && entry.userId === currentUserId)

          const orderClass =
            top.length >= 3
              ? first
                ? "order-1 md:order-2"
                : second
                  ? "order-2 md:order-1"
                  : "order-3 md:order-3"
              : first
                ? "order-1"
                : "order-2"

          const cardTone = first
            ? "border-[#DCE7FA] border-t-2 border-t-[#F59E0B] bg-white shadow-xs dark:border-border dark:border-t-[#F59E0B] dark:bg-card"
            : second
              ? "border-[#DCE7FA] border-t-2 border-t-[#94A3B8] bg-white dark:border-border dark:border-t-[#94A3B8] dark:bg-card"
              : third
                ? "border-[#DCE7FA] border-t-2 border-t-[#D97706] bg-white dark:border-border dark:border-t-[#D97706] dark:bg-card"
                : "border-[#DCE7FA] bg-white dark:border-border dark:bg-card"

          const rankBadgeTone = first
            ? "bg-[#F59E0B] text-white"
            : second
              ? "bg-[#94A3B8] text-white"
              : "bg-[#D97706] text-white"

          const best = entry.bestPeerSubject

          return (
            <li
              key={`${entry.rank}-${entry.userId}-${entry.title}`}
              className={cn(
                "min-w-0 animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none",
                orderClass
              )}
            >
              <div
                className={cn(
                  "flex h-full flex-col justify-between gap-4 rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                  cardTone
                )}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums",
                        rankBadgeTone
                      )}
                    >
                      {first && <Trophy className="h-3.5 w-3.5" aria-hidden />}
                      <span>Rank #{entry.rank}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isMe && (
                        <Badge variant="default" className="text-[10px]">
                          You
                        </Badge>
                      )}
                      <span className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                        {entry.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10 shrink-0 border border-border">
                      <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                        {initials(entry.studentName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-base font-bold leading-snug break-words whitespace-normal text-foreground">
                        {entry.studentName}
                      </p>
                      <p className="text-xs leading-relaxed break-words whitespace-normal text-muted-foreground">
                        {entry.title}
                      </p>
                    </div>
                  </div>

                  {best && (
                    <button
                      type="button"
                      onClick={() => onSelectStudent?.(entry)}
                      className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md bg-primary/[0.06] px-2.5 py-1 text-left text-[11px] font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <Award className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="break-words whitespace-normal">
                        {best.peerRank === 1
                          ? `Top in ${best.subject} · Rank #1`
                          : `Best Subject Rank · ${best.subject} #${best.peerRank}`}
                      </span>
                    </button>
                  )}
                </div>

                <div className="mt-auto space-y-2 border-t border-border/70 pt-3">
                  <div className="flex items-baseline justify-between gap-2 tabular-nums">
                    <span className="text-xs font-medium text-muted-foreground">
                      Marks
                    </span>
                    <span className="text-sm font-bold text-foreground">
                      {entry.score}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        / {entry.maxMarks}
                      </span>
                    </span>
                  </div>
                  <ScoreBar value={entry.percentage} />
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
