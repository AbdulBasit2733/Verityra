"use client"

import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileCheck2,
  MessageSquareQuote,
  PenLine,
  XCircle,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { FormattedDate } from "@/components/ui/date-picker"
import { getSimpleAnswerStatus } from "@/components/shared/expected-answer-tooltip"
import { cn } from "@/lib/utils"
import type { StudentEvaluationDetail } from "./types"

export type QuestionFilterValue = "ALL" | "WRONG" | "PARTIAL" | "CORRECT"

export function EvaluationScoreSummary({
  detail,
  counts,
  activeFilter,
  needsHandwritingWork,
  onSelectFilter,
  onOpenHandwriting,
}: {
  detail: StudentEvaluationDetail
  counts: {
    all: number
    correct: number
    partial: number
    wrong: number
  }
  activeFilter: QuestionFilterValue
  needsHandwritingWork: boolean
  onSelectFilter: (filter: QuestionFilterValue) => void
  onOpenHandwriting: () => void
}) {
  const evaluation = detail.evaluation

  if (!evaluation) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-primary/25 bg-card px-4 py-3">
        <Clock3 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">
            Your answer sheet is being checked
          </p>
          <p className="text-xs text-muted-foreground">
            Marks, right answers, and handwriting feedback will appear here as
            soon as checking finishes.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-12">
      {/* Tile 1: Total Marks & Progress */}
      <button
        type="button"
        onClick={() => onSelectFilter("ALL")}
        className={cn(
          "col-span-2 flex flex-col justify-between gap-2 rounded-md border bg-card px-4 py-3 text-left transition-colors lg:col-span-4",
          activeFilter === "ALL"
            ? "border-primary ring-1 ring-primary/25"
            : "border-border hover:border-primary/40"
        )}
      >
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
              Total Score
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-heading text-2xl font-extrabold tracking-tight text-primary tabular-nums sm:text-3xl">
                {evaluation.totalMarksAwarded}
              </span>
              <span className="text-sm font-semibold text-muted-foreground tabular-nums">
                / {evaluation.maxMarks}
              </span>
            </div>
          </div>
          <Badge className="rounded-sm bg-primary/10 px-2 py-0.5 text-xs font-extrabold text-primary tabular-nums hover:bg-primary/15">
            {evaluation.percentage.toFixed(1)}%
          </Badge>
        </div>
        <div className="space-y-1.5">
          <Progress value={evaluation.percentage} className="h-2" />
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <FileCheck2 className="h-3 w-3 text-primary" aria-hidden="true" />
              {counts.all} questions checked
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays
                className="h-3 w-3 text-primary"
                aria-hidden="true"
              />
              {evaluation.evaluatedAt ? (
                <FormattedDate date={evaluation.evaluatedAt} />
              ) : (
                "Recent"
              )}
            </span>
          </div>
        </div>
      </button>

      {/* Tile 2: Correct */}
      <button
        type="button"
        onClick={() => onSelectFilter("CORRECT")}
        className={cn(
          "flex flex-col justify-between rounded-md border px-3.5 py-3 text-left transition-colors lg:col-span-2",
          activeFilter === "CORRECT"
            ? "border-emerald-600 bg-emerald-50/90 ring-1 ring-emerald-600/25 dark:border-emerald-500 dark:bg-emerald-950/60"
            : "border-emerald-200/80 bg-card hover:bg-emerald-50/50 dark:border-emerald-900/60 dark:hover:bg-emerald-950/30"
        )}
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Correct
        </span>
        <div className="mt-1 flex items-baseline justify-between gap-1">
          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
            {counts.correct}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
            of {counts.all}
          </span>
        </div>
      </button>

      {/* Tile 3: Partial */}
      <button
        type="button"
        onClick={() => onSelectFilter("PARTIAL")}
        className={cn(
          "flex flex-col justify-between rounded-md border px-3.5 py-3 text-left transition-colors lg:col-span-2",
          activeFilter === "PARTIAL"
            ? "border-amber-600 bg-amber-50/90 ring-1 ring-amber-600/25 dark:border-amber-500 dark:bg-amber-950/60"
            : "border-amber-200/80 bg-card hover:bg-amber-50/50 dark:border-amber-900/60 dark:hover:bg-amber-950/30"
        )}
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
          <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Partial
        </span>
        <div className="mt-1 flex items-baseline justify-between gap-1">
          <span className="text-2xl font-extrabold text-amber-800 tabular-nums dark:text-amber-300">
            {counts.partial}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
            of {counts.all}
          </span>
        </div>
      </button>

      {/* Tile 4: Wrong / Skipped */}
      <button
        type="button"
        onClick={() => onSelectFilter("WRONG")}
        className={cn(
          "flex flex-col justify-between rounded-md border px-3.5 py-3 text-left transition-colors lg:col-span-2",
          activeFilter === "WRONG"
            ? "border-rose-600 bg-rose-50/90 ring-1 ring-rose-600/25 dark:border-rose-500 dark:bg-rose-950/60"
            : "border-rose-200/80 bg-card hover:bg-rose-50/50 dark:border-rose-900/60 dark:hover:bg-rose-950/30"
        )}
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Wrong / Skipped
        </span>
        <div className="mt-1 flex items-baseline justify-between gap-1">
          <span className="text-2xl font-extrabold text-rose-700 tabular-nums dark:text-rose-300">
            {counts.wrong}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
            of {counts.all}
          </span>
        </div>
      </button>

      {/* Tile 5: Handwriting Status */}
      <button
        type="button"
        onClick={onOpenHandwriting}
        className={cn(
          "flex flex-col justify-between rounded-md border bg-card px-3.5 py-3 text-left transition-colors lg:col-span-2",
          needsHandwritingWork
            ? "border-amber-300 bg-amber-50/50 hover:bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
            : "border-border hover:border-primary/40"
        )}
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
          <PenLine className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          Handwriting
        </span>
        <div className="mt-1">
          <span
            className={cn(
              "block text-sm font-extrabold",
              needsHandwritingWork
                ? "text-amber-800 dark:text-amber-300"
                : "text-emerald-700 dark:text-emerald-300"
            )}
          >
            {needsHandwritingWork ? "Needs Polish" : "Clear & Neat"}
          </span>
          <span className="text-[11px] text-muted-foreground">
            View handwriting notes →
          </span>
        </div>
      </button>
    </div>
  )
}

export function EvaluationSummaryPanel({
  detail,
  onJumpToQuestion,
}: {
  detail: StudentEvaluationDetail
  onJumpToQuestion: (questionId: string) => void
}) {
  const evaluation = detail.evaluation
  if (!evaluation) return null

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Left 5 cols: Overall Feedback + Teacher's Note */}
      <div className="space-y-3 lg:col-span-5">
        <div className="rounded-md border border-border bg-background p-4">
          <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Overall feedback
          </p>
          <p className="mt-2 text-sm leading-6 text-foreground">
            {evaluation.generalFeedback}
          </p>
        </div>

        {evaluation.adminNotes?.trim() && (
          <div className="rounded-md border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
            <p className="flex items-center gap-1.5 text-xs font-bold text-primary dark:text-blue-300">
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              Teacher&apos;s overall note
            </p>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-foreground">
              {evaluation.adminNotes}
            </p>
          </div>
        )}

        {(evaluation.legibilityWarning || evaluation.uncertaintyFlag) && (
          <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-5 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold">Handwriting check note</p>
              <p className="mt-0.5">
                Some lines were slightly hard to read. Check the Handwriting tab
                for tips to keep every answer sharp.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Right 7 cols: Full-Width Visual Marks Distribution Matrix */}
      <div className="rounded-md border border-border bg-background p-4 lg:col-span-7">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Marks breakdown across all questions
          </p>
          <span className="text-[11px] text-muted-foreground">
            Click any bar to inspect answer
          </span>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {evaluation.questions.map((q) => {
            const pct =
              q.maxMarks > 0
                ? Math.min(100, Math.round((q.marksAwarded / q.maxMarks) * 100))
                : 0
            const status = getSimpleAnswerStatus(q)
            const barColor =
              status.key === "CORRECT"
                ? "bg-emerald-500"
                : status.key === "PARTIAL"
                  ? "bg-amber-500"
                  : "bg-rose-500"

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onJumpToQuestion(q.id)}
                className="group flex flex-col gap-1.5 rounded-md border border-border/80 bg-card p-2.5 text-left transition-colors hover:border-primary/50 hover:bg-muted/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary group-hover:underline">
                    {q.questionNumber}
                  </span>
                  <span className="text-xs font-bold text-foreground tabular-nums">
                    {q.marksAwarded}/{q.maxMarks} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full transition-all", barColor)}
                    style={{ width: `${Math.max(pct, 4)}%` }}
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
