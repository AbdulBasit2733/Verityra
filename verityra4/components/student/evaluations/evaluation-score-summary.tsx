"use client"

import { AlertTriangle, Clock3, MessageSquareQuote } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FormattedDate } from "@/components/ui/date-picker"
import { getSimpleAnswerStatus } from "@/components/shared/expected-answer-tooltip"
import { cn } from "@/lib/utils"
import type { StudentEvaluationDetail } from "./types"

export type QuestionFilterValue = "ALL" | "WRONG" | "PARTIAL" | "CORRECT"

export function EvaluationScoreSummary({
  detail,
  counts,
  activeFilter,
  onSelectFilter,
}: {
  detail: StudentEvaluationDetail
  counts: {
    all: number
    correct: number
    partial: number
    wrong: number
  }
  activeFilter: QuestionFilterValue
  onSelectFilter: (filter: QuestionFilterValue) => void
}) {
  const evaluation = detail.evaluation

  if (!evaluation) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-primary/25 bg-card px-4 py-3">
        <Clock3 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">
            {detail.status === "FAILED"
              ? "Checking failed"
              : detail.status === "REVIEW_REQUIRED"
                ? "Waiting for teacher review"
                : "Your answer sheet is being checked"}
          </p>
          <p className="text-xs text-muted-foreground">
            {detail.status === "FAILED"
              ? "Your submission is saved. Contact your teacher for a recheck."
              : "Marks and feedback will appear here once released."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <ScoreControls
      score={evaluation.totalMarksAwarded}
      max={evaluation.maxMarks}
      percentage={evaluation.percentage}
      attempt={detail.attemptNumber}
      evaluatedAt={evaluation.evaluatedAt}
      counts={counts}
      activeFilter={activeFilter}
      onSelectFilter={onSelectFilter}
    />
  )
}
export function ScoreControls({
  score,
  max,
  percentage,
  attempt,
  evaluatedAt,
  counts,
  activeFilter,
  onSelectFilter,
}: Omit<Parameters<typeof EvaluationScoreSummary>[0], "detail"> & {
  score: number
  max: number
  percentage: number
  attempt: number
  evaluatedAt?: string | null
}) {
  const filters = [
    ["ALL", "All", counts.all],
    ["CORRECT", "Correct", counts.correct],
    ["PARTIAL", "Partial", counts.partial],
    ["WRONG", "Missed", counts.wrong],
  ] as const
  return (
    <section
      aria-label="Attempt score"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border bg-card px-4 py-3"
    >
      <div className="mr-auto">
        <p className="text-xs text-muted-foreground">
          Attempt {attempt}{" "}
          {evaluatedAt && <FormattedDate date={evaluatedAt} />}
        </p>
        <strong className="text-lg tabular-nums">
          {score}/{max}{" "}
          <span className="ml-2 text-sm text-primary">
            {Number(percentage.toFixed(1))}%
          </span>
        </strong>
      </div>
      <div
        role="group"
        aria-label="Filter answers"
        className="grid w-full grid-cols-2 gap-1 sm:flex sm:w-auto sm:flex-wrap"
      >
        {filters.map(([key, label, count]) => (
          <Button
            key={key}
            size="sm"
            variant={activeFilter === key ? "secondary" : "ghost"}
            aria-pressed={key === activeFilter}
            onClick={() => onSelectFilter(key)}
          >
            {label} ({count})
          </Button>
        ))}
      </div>
    </section>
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
          <div className="rounded-md border border-blue-200 bg-blue-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              Teacher&apos;s overall note
            </p>
            <p className="mt-1.5 text-sm leading-6 whitespace-pre-line text-foreground">
              {evaluation.adminNotes}
            </p>
          </div>
        )}

        {(evaluation.legibilityWarning || evaluation.uncertaintyFlag) && (
          <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-5 text-amber-950">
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
                    className={cn(
                      "h-full rounded-full transition-all",
                      barColor
                    )}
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
