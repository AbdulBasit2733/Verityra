"use client"

import * as React from "react"
import { BookOpenCheck, HelpCircle } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export type SimpleAnswerStatus = {
  key: "CORRECT" | "PARTIAL" | "WRONG" | "SKIPPED"
  label: "Correct" | "Partial" | "Wrong" | "Not attempted"
  badgeClass: string
}

export function getSimpleAnswerStatus(input: {
  marksAwarded: number
  maxMarks: number
  feedback?: string | null
  scoreExplanation?: string | null
}): SimpleAnswerStatus {
  const text = `${input.feedback || ""} ${input.scoreExplanation || ""}`.toLowerCase()
  if (
    input.marksAwarded <= 0 &&
    /(not attempted|unattempted|no response|skipped|blank answer)/i.test(text)
  ) {
    return {
      key: "SKIPPED",
      label: "Not attempted",
      badgeClass:
        "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    }
  }
  if (input.marksAwarded <= 0) {
    return {
      key: "WRONG",
      label: "Wrong",
      badgeClass:
        "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300",
    }
  }
  const ratio = input.maxMarks > 0 ? input.marksAwarded / input.maxMarks : 0
  if (ratio >= 0.8) {
    return {
      key: "CORRECT",
      label: "Correct",
      badgeClass:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
    }
  }
  return {
    key: "PARTIAL",
    label: "Partial",
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  }
}

export function ExpectedAnswerTooltip({
  expectedAnswer,
  missingPoints,
  questionNumber,
  compact = false,
  className,
}: {
  expectedAnswer?: string | null
  missingPoints?: string | null
  questionNumber: string
  compact?: boolean
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const answerText =
    expectedAnswer?.trim() ||
    missingPoints?.trim() ||
    "Key steps and concepts for this question were not recorded."

  return (
    <TooltipProvider delay={150}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOpen((prev) => !prev)
              }}
              aria-label={`See right answer for ${questionNumber}`}
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-blue-100/80 focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-950",
                className
              )}
            />
          }
        >
          <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{compact ? "Right answer" : "See right answer"}</span>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={8}
          className="max-w-xs border border-slate-700 bg-slate-950 p-3 text-left text-xs leading-relaxed text-slate-100 shadow-lg sm:max-w-sm"
        >
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-blue-300">
              <BookOpenCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Right answer ({questionNumber})
            </p>
            <p className="whitespace-pre-line text-slate-100">{answerText}</p>
            {missingPoints?.trim() &&
              missingPoints.trim() !== answerText && (
                <p className="border-t border-slate-800 pt-1.5 text-[11px] text-amber-200">
                  <span className="font-semibold">Missing: </span>
                  {missingPoints.trim()}
                </p>
              )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
