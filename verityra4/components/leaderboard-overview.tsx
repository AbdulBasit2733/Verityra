"use client"

import { cn } from "@/lib/utils"
import type { LeaderboardEntry, LeaderboardMode } from "./leaderboard-client"
import { initials, RankChip, ScoreBar } from "./leader-board-parts"

export function LeaderboardOverview({
  rankings,
  mode = "test-series",
}: {
  rankings: LeaderboardEntry[]
  mode?: LeaderboardMode
}) {
  const top = rankings.slice(0, 3)
  return (
    <section aria-label="Top three rankings" className="relative space-y-5">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 hidden h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/15 md:block"
      />
      <ol className="relative grid grid-cols-1 gap-4 md:grid-cols-3 md:items-stretch">
        {top.map((entry) => (
          <PodiumCard
            key={`${entry.rank}-${entry.studentName}-${entry.testTitle}-${entry.submittedAt}`}
            entry={entry}
            mode={mode}
          />
        ))}
      </ol>
    </section>
  )
}

function PodiumCard({
  entry,
  mode,
}: {
  entry: LeaderboardEntry
  mode: LeaderboardMode
}) {
  const first = entry.rank === 1
  const order =
    entry.rank === 1
      ? "md:order-2 md:-translate-y-2"
      : entry.rank === 2
        ? "md:order-1"
        : "md:order-3"

  return (
    <li
      className={cn(
        "relative flex h-full min-h-56 min-w-0 flex-col justify-between overflow-hidden rounded-md border p-5 transition-colors duration-200 sm:p-6",
        first
          ? "ui-ink-surface shadow-panel border-white/10"
          : "border-border bg-card shadow-none",
        order
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <RankChip rank={entry.rank} />
            <span
              aria-hidden
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                first ? "bg-white/10 text-white" : "bg-muted text-foreground"
              )}
            >
              {initials(entry.studentName)}
            </span>
          </div>
          {first && (
            <span className="shrink-0 rounded-sm bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-200">
              Top rank
            </span>
          )}
        </div>

        <div className="min-w-0 space-y-1">
          <p
            className={cn(
              "text-base font-bold break-words whitespace-normal",
              first ? "text-white" : "text-foreground"
            )}
          >
            {entry.studentName}
          </p>
          <p
            className={cn(
              "text-xs leading-relaxed break-words whitespace-normal",
              first ? "text-slate-300" : "text-muted-foreground"
            )}
          >
            {entry.testTitle}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        <p
          className={cn(
            "font-heading font-extrabold tabular-nums",
            first ? "text-4xl text-white" : "text-3xl text-foreground"
          )}
        >
          {entry.score}
          <span
            className={cn(
              "ml-1 text-sm font-medium",
              first ? "text-slate-300" : "text-muted-foreground"
            )}
          >
            / {entry.maxMarks}
          </span>
        </p>
        <ScoreBar value={entry.percentage} onDark={first} />
        <p
          className={cn(
            "text-xs font-semibold tabular-nums",
            first ? "text-slate-200" : "text-muted-foreground"
          )}
        >
          {entry.percentage.toFixed(1)}%
          {mode === "test-series" && entry.totalSubjects
            ? ` · ${entry.subjectsCompleted ?? 1}/${entry.totalSubjects} subjects`
            : ` · Attempt ${entry.attemptNumber}`}
        </p>
      </div>
    </li>
  )
}
