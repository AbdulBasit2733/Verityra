"use client"

import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Lightbulb,
  MessageSquare,
  MessageSquareQuote,
  PenLine,
} from "lucide-react"
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import {
  ExpectedAnswerTooltip,
  getSimpleAnswerStatus,
} from "@/components/shared/expected-answer-tooltip"
import { cn } from "@/lib/utils"
import type { StudentEvaluationQuestion } from "./types"

export function EvaluationQuestionCard({
  question,
}: {
  question: StudentEvaluationQuestion
}) {
  const percentage =
    question.maxMarks > 0
      ? Math.min(100, Math.round((question.marksAwarded / question.maxMarks) * 100))
      : 0
  const status = getSimpleAnswerStatus(question)
  const lostMarks = question.marksAwarded < question.maxMarks
  const hasTeacherNote = Boolean(question.adminNotes?.trim())
  const rightAnswerText =
    question.correctAnswer?.trim() || question.examinerExpectation
  const handwritingText =
    question.handwritingFeedback?.trim() ||
    (!question.isLegible
      ? "Parts of this answer were hard to read. Write slightly larger, leave clean spaces between words and lines, and cross out mistakes with one neat line instead of overwriting."
      : null)

  const leftStripeClass =
    status.key === "CORRECT"
      ? "border-l-emerald-500"
      : status.key === "PARTIAL"
        ? "border-l-amber-500"
        : "border-l-rose-500"

  const barColor =
    status.key === "CORRECT"
      ? "bg-emerald-500"
      : status.key === "PARTIAL"
        ? "bg-amber-500"
        : "bg-rose-500"

  return (
    <AccordionItem
      id={`eval-q-${question.id}`}
      value={question.id}
      className={cn(
        "scroll-mt-24 rounded-md border border-l-4 border-border bg-background px-3.5 transition-colors data-[open]:border-primary/50 sm:px-4",
        leftStripeClass
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap">
        <AccordionTrigger className="min-w-0 flex-1 py-3 hover:no-underline sm:py-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 pr-2">
            <span className="inline-flex min-w-[3.25rem] items-center justify-center rounded-sm bg-primary/10 px-2 py-0.5 font-mono text-xs font-extrabold text-primary">
              {question.questionNumber}
            </span>
            <Badge
              variant="outline"
              className={cn(
                "rounded-sm px-2 py-0 text-[11px] font-semibold",
                status.badgeClass
              )}
            >
              {status.label}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground tabular-nums sm:text-sm">
              {question.marksAwarded} / {question.maxMarks}
              <span className="text-[11px] font-medium text-muted-foreground">
                ({percentage}%)
              </span>
            </span>
            <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted xl:block">
              <div
                className={cn("h-full rounded-full", barColor)}
                style={{ width: `${Math.max(percentage, 5)}%` }}
              />
            </div>
            {hasTeacherNote && (
              <Badge
                variant="outline"
                className="rounded-sm border-blue-200 bg-blue-50 px-1.5 py-0 text-[10px] font-semibold text-primary dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
              >
                Teacher note
              </Badge>
            )}
            {!question.isLegible && (
              <Badge
                variant="outline"
                className="rounded-sm border-amber-200 bg-amber-50 px-1.5 py-0 text-[10px] font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
              >
                Hard to read
              </Badge>
            )}
            <span className="hidden min-w-0 flex-1 truncate text-xs font-normal text-muted-foreground md:inline">
              {question.feedback}
            </span>
          </div>
        </AccordionTrigger>

        {lostMarks && (
          <div className="pb-2.5 sm:pb-0">
            <ExpectedAnswerTooltip
              questionNumber={question.questionNumber}
              expectedAnswer={rightAnswerText}
              missingPoints={question.missingConcepts}
              compact
            />
          </div>
        )}
      </div>

      <AccordionContent className="pt-0 pb-3.5 sm:pb-4">
        <div className="space-y-2.5 border-t border-border/70 pt-3">
          {hasTeacherNote && (
            <div className="rounded-md border border-blue-200 bg-blue-50/70 p-3 text-xs leading-relaxed text-foreground sm:text-sm dark:border-blue-900 dark:bg-blue-950/40">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-primary uppercase dark:text-blue-300">
                <MessageSquareQuote
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                Teacher&apos;s feedback
              </p>
              <p className="mt-1 whitespace-pre-line">{question.adminNotes}</p>
            </div>
          )}

          {/* Top 2-Column Pair: Feedback + Right Answer */}
          <div className="grid gap-2.5 md:grid-cols-2">
            <FeedbackBlock
              icon={MessageSquare}
              label="Feedback on your answer"
              text={question.feedback}
            />
            <div className="space-y-1 rounded-md border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 uppercase dark:text-emerald-300">
                <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Right answer
              </p>
              <p className="whitespace-pre-line text-xs leading-relaxed text-foreground sm:text-sm">
                {rightAnswerText}
              </p>
            </div>
          </div>

          {/* Bottom 2-Column Grid: Strengths, Missing, Improve, Handwriting */}
          <div className="grid gap-2.5 md:grid-cols-2">
            <FeedbackBlock
              icon={CheckCircle2}
              label="What you got right"
              text={question.strengths}
            />
            <FeedbackBlock
              icon={Lightbulb}
              label="How to do better"
              text={question.improvementAdvice}
            />
            {question.missingConcepts && (
              <div className="space-y-1 rounded-md border border-amber-200 bg-amber-50/80 p-3 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="text-[11px] font-bold uppercase">
                  What was missing
                </p>
                <p className="text-xs leading-relaxed sm:text-sm">
                  {question.missingConcepts}
                </p>
              </div>
            )}
            {handwritingText && (
              <div
                className={cn(
                  "space-y-1 rounded-md border p-3",
                  !question.isLegible
                    ? "border-amber-200 bg-amber-50/80 dark:border-amber-900 dark:bg-amber-950/40"
                    : "border-border/70 bg-card"
                )}
              >
                <p
                  className={cn(
                    "flex items-center gap-1.5 text-[11px] font-bold uppercase",
                    !question.isLegible
                      ? "text-amber-900 dark:text-amber-200"
                      : "text-muted-foreground"
                  )}
                >
                  <PenLine
                    className={cn(
                      "h-3.5 w-3.5",
                      !question.isLegible ? "text-amber-600" : "text-primary"
                    )}
                    aria-hidden="true"
                  />
                  Handwriting &amp; presentation
                </p>
                <p className="text-xs leading-relaxed text-foreground sm:text-sm">
                  {handwritingText}
                </p>
              </div>
            )}
          </div>

          {question.isUncertain && (
            <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>This answer was marked for a closer manual check.</span>
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

function FeedbackBlock({
  icon: Icon,
  label,
  text,
}: {
  icon: typeof MessageSquare
  label: string
  text: string
}) {
  return (
    <div className="space-y-1 rounded-md border border-border/70 bg-card p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase">
        <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        {label}
      </p>
      <p className="text-xs leading-relaxed text-foreground sm:text-sm">
        {text}
      </p>
    </div>
  )
}
