"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { DataTable, DataTableColumn } from "@/components/ui/data-table"
import { useConfirm } from "@/components/providers/confirm-dialog-provider"
import { useGlobalError } from "@/components/providers/error-dialog-provider"
import { toast } from "@/components/ui/sonner"
import {
  ExpectedAnswerTooltip,
  getSimpleAnswerStatus,
} from "@/components/shared/expected-answer-tooltip"
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Loader2,
  PenLine,
  ShieldCheck,
} from "lucide-react"
import { adminReviewScoreAction } from "@/actions/evaluation-actions"
import { cn } from "@/lib/utils"

interface ReviewQuestion {
  id: string
  questionNumber: string
  maxMarks: number
  marksAwarded: number
  feedback?: string | null
  missingConcepts?: string | null
  scoreExplanation?: string | null
  strengths?: string | null
  examinerExpectation?: string | null
  correctAnswer?: string | null
  handwritingFeedback?: string | null
  improvementAdvice?: string | null
  adminNotes?: string | null
  isLegible?: boolean
}

interface ReviewEvaluation {
  id: string
  maxMarks: number
  status: string
  generalFeedback?: string | null
  handwritingFeedback?: string | null
  legibilityWarning?: boolean
  adminNotes?: string | null
  questions?: ReviewQuestion[]
}

interface ReviewRun {
  id: string
  runNumber: number
  trigger: string
  status: string
  totalMarksAwarded?: number | null
  maxMarks?: number | null
  questions?: Array<{ id: string }>
}

function compareQuestionLabels(a: string, b: string): number {
  return String(a || "").localeCompare(String(b || ""), undefined, {
    numeric: true,
    sensitivity: "base",
  })
}

export function AdminScoreReviewEditor({
  submissionId,
  initialEvaluation,
  configuredMaxMarks,
  evaluationRuns = [],
  fileUrl,
}: {
  submissionId: string
  initialEvaluation: ReviewEvaluation
  configuredMaxMarks?: number
  evaluationRuns?: ReviewRun[]
  fileUrl: string
}) {
  const router = useRouter()
  const confirm = useConfirm()
  const { showError } = useGlobalError()
  const effectiveMaxMarks =
    configuredMaxMarks && configuredMaxMarks > 0
      ? configuredMaxMarks
      : initialEvaluation.maxMarks
  const [questions, setQuestions] = useState<ReviewQuestion[]>(() =>
    [...(initialEvaluation.questions || [])].sort((a, b) =>
      compareQuestionLabels(a.questionNumber, b.questionNumber)
    )
  )
  const [adminNotes, setAdminNotes] = useState(
    initialEvaluation.adminNotes || ""
  )
  const [dirty, setDirty] = useState(false)
  useEffect(() => {
    if (!dirty) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    function guard(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest('a[href]:not([target="_blank"]):not([download])') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !window.confirm("Discard unsaved marks and feedback?")
      ) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", warn)
    document.addEventListener("click", guard, true)
    return () => {
      window.removeEventListener("beforeunload", warn)
      document.removeEventListener("click", guard, true)
    }
  }, [dirty])
  const [loading, setLoading] = useState(false)
  const calculatedTotal = Number(
    questions
      .reduce((sum, question) => sum + (Number(question.marksAwarded) || 0), 0)
      .toFixed(2)
  )
  const percentage =
    effectiveMaxMarks > 0
      ? Number(((calculatedTotal / effectiveMaxMarks) * 100).toFixed(2))
      : 0
  const unclearQuestionsCount = questions.filter(
    (q) => q.isLegible === false
  ).length
  const needsHandwritingWork =
    Boolean(initialEvaluation.legibilityWarning) || unclearQuestionsCount > 0
  const handwritingSortedQuestions = [...questions].sort(
    (a, b) => Number(a.isLegible !== false) - Number(b.isLegible !== false)
  )

  function handleScoreChange(
    questionId: string,
    value: number,
    maxMarks: number
  ) {
    const score = Math.max(0, Math.min(maxMarks, value))
    setDirty(true)
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId
          ? { ...question, marksAwarded: score }
          : question
      )
    )
  }

  function handleNotesChange(questionId: string, notes: string) {
    setDirty(true)
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId
          ? { ...question, adminNotes: notes }
          : question
      )
    )
  }

  async function handleSaveReview(event: React.FormEvent) {
    event.preventDefault()
    const confirmed = await confirm({
      title: "Save Marks & Teacher Feedback?",
      description: `This will set the student's total marks to ${calculatedTotal} / ${effectiveMaxMarks} (${percentage}%) and show your feedback on their result page.`,
      confirmText: "Save Changes",
      cancelText: "Continue Editing",
      badgeText: "Score Review",
    })
    if (!confirmed) return
    setLoading(true)
    try {
      const result = await adminReviewScoreAction(
        submissionId,
        questions.map((question) => ({
          questionEvaluationId: question.id,
          newMarksAwarded: Number(question.marksAwarded),
          adminNotes: question.adminNotes ?? undefined,
        })),
        adminNotes
      )
      if (!result.success) {
        showError({
          title: "Save Failed",
          message: result.error || "Could not save marks and feedback.",
          code: "SCORE_REVIEW_ERR",
        })
        return
      }
      toast.success("Marks and feedback saved", {
        description: `${calculatedTotal}/${effectiveMaxMarks} updated for this student.`,
      })
      setDirty(false)
      router.refresh()
    } catch {
      showError({
        title: "Unexpected Server Error",
        message: "An unexpected error occurred while saving your review.",
        code: "SYS_ERR",
      })
    } finally {
      setLoading(false)
    }
  }

  const columns: DataTableColumn<ReviewQuestion>[] = [
    {
      id: "questionNumber",
      header: "Question",

      sortable: true,
      sortAccessor: (q) => {
        const match = String(q.questionNumber || "").match(/\d+/)
        return match ? parseInt(match[0], 10) : String(q.questionNumber || "")
      },
      searchAccessor: (q) =>
        `${q.questionNumber} ${q.feedback || ""} ${q.missingConcepts || ""} ${q.adminNotes || ""}`,
      className: "w-24 font-bold text-primary align-top",
      cell: (q) => (
        <div className="space-y-1.5 pt-1">
          <span className="block font-mono font-bold text-primary">
            {q.questionNumber}
          </span>
          <span className="block text-[11px] font-medium text-muted-foreground">
            Max {q.maxMarks}
          </span>
        </div>
      ),
    },
    {
      id: "marksAwarded",
      mobileSummary: (row) => String(row.marksAwarded) + " marks",
      header: "Marks given",
      sortable: true,
      sortAccessor: (q) => Number(q.marksAwarded),
      className: "w-32 align-top",
      cell: (q) => (
        <div className="flex items-center gap-1.5">
          <Input
            type="number"
            step={0.5}
            min={0}
            max={q.maxMarks}
            value={q.marksAwarded}
            aria-label={`Marks given for ${q.questionNumber}`}
            onChange={(event) =>
              handleScoreChange(
                q.id,
                Number(event.target.value) || 0,
                q.maxMarks
              )
            }
            className="h-9 w-20 rounded-md font-bold text-primary"
          />
          <span className="text-xs font-medium text-muted-foreground">
            /{q.maxMarks}
          </span>
        </div>
      ),
    },
    {
      id: "feedback",
      header: "Feedback",
      sortable: false,
      className: "min-w-[340px] whitespace-normal align-top",
      cell: (q) => <QuestionFeedbackCell question={q} />,
    },
    {
      id: "adminNotes",
      header: "Teacher feedback",
      sortable: false,
      className: "min-w-[260px] align-top",
      cell: (q) => (
        <Textarea
          value={q.adminNotes || ""}
          onChange={(event) => handleNotesChange(q.id, event.target.value)}
          placeholder="Write feedback for the student..."
          aria-label={`Teacher feedback for ${q.questionNumber}`}
          rows={2}
          className="min-h-[68px] resize-y rounded-md text-xs leading-relaxed"
        />
      ),
    },
  ]

  return (
    <form onSubmit={handleSaveReview} className="space-y-5">
      <Tabs defaultValue="questions" className="space-y-5">
        <TabsList
          variant="line"
          className="w-full justify-start overflow-x-auto border-b border-border"
        >
          <TabsTrigger
            value="questions"
            className="px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Answers checked{" "}
            <span className="ml-1 rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">
              {questions.length}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="summary"
            className="px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Summary
          </TabsTrigger>
          <TabsTrigger
            value="handwriting"
            className="px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Handwriting
            {needsHandwritingWork && (
              <span className="ml-1 rounded-sm bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                Alert
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="finalize"
            className="px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Overall note
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            History{" "}
            <span className="ml-1 rounded-sm bg-muted px-1.5 py-0.5 text-[10px]">
              {evaluationRuns.length}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-5 pt-1">
          <div className="grid grid-cols-1 divide-y border-y border-border bg-muted/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <SummaryMetric
              label="Total marks"
              value={`${calculatedTotal} / ${effectiveMaxMarks}`}
            />
            <SummaryMetric
              label="Percentage"
              value={`${percentage}%`}
              valueClass="text-emerald-600"
            />
            <div className="px-4 py-4 sm:px-5">
              <span className="block text-[11px] font-semibold text-muted-foreground">
                Status
              </span>
              <Badge variant="outline" className="mt-2 text-xs font-semibold">
                {initialEvaluation.status}
              </Badge>
            </div>
          </div>
          {initialEvaluation.generalFeedback && (
            <div className="rounded-md border border-border bg-card p-4">
              <p className="text-[11px] font-semibold text-muted-foreground">
                Overall feedback
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {initialEvaluation.generalFeedback}
              </p>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <FileText className="h-3.5 w-3.5" /> Open answer sheet
            </a>
            <a
              href={
                fileUrl.includes("?")
                  ? `${fileUrl}&download=1`
                  : `${fileUrl}?download=1`
              }
              download
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" /> Download sheet
            </a>
          </div>
        </TabsContent>

        <TabsContent value="handwriting" className="space-y-4 pt-1">
          <div className="space-y-3 rounded-md border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PenLine className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 className="text-sm font-bold text-foreground">
                  Overall handwriting &amp; presentation
                </h3>
              </div>
              <Badge
                variant="outline"
                className={
                  needsHandwritingWork
                    ? "border-amber-200 bg-amber-50 text-[11px] font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                    : "border-emerald-200 bg-emerald-50 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                }
              >
                {needsHandwritingWork
                  ? "Needs handwriting improvement"
                  : "Clear handwriting"}
              </Badge>
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {initialEvaluation.handwritingFeedback?.trim() ||
                (needsHandwritingWork
                  ? "Some parts of this student's handwriting were hard to read. Review the flagged questions below."
                  : "Handwriting across this sheet was clear and easy to read.")}
            </p>
          </div>

          <div className="rounded-md border border-border bg-card p-4">
            <h4 className="text-xs font-bold text-muted-foreground">
              Question-by-question handwriting notes
            </h4>
            <div className="mt-3 divide-y divide-border border-t border-border">
              {handwritingSortedQuestions.map((q) => {
                const isClear = q.isLegible !== false
                const note =
                  q.handwritingFeedback?.trim() ||
                  (isClear
                    ? "Handwriting is readable."
                    : "Handwriting was difficult to read; student advised to improve spacing and clarity.")
                return (
                  <div key={q.id} className="space-y-1 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {q.questionNumber}
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          isClear
                            ? "border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : "border-amber-200 bg-amber-50 text-[10px] font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                        }
                      >
                        {isClear ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Clear
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" /> Hard to read
                          </span>
                        )}
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-foreground">
                      {note}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-3 pt-1">
          {evaluationRuns.length ? (
            evaluationRuns.map((run) => (
              <div
                key={run.id}
                className="flex flex-col gap-2 border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Check #{run.runNumber} ·{" "}
                    {run.trigger === "AUTOMATIC" ? "Initial check" : "Re-check"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {run.questions?.length || 0} questions checked
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-sm font-bold text-primary">
                    {run.totalMarksAwarded ?? "—"} / {run.maxMarks ?? "—"}
                  </p>
                  <Badge variant="outline" className="mt-1 text-[11px]">
                    {run.status}
                  </Badge>
                </div>
              </div>
            ))
          ) : (
            <div className="border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
              No check history is available yet.
            </div>
          )}
        </TabsContent>

        <TabsContent value="questions" className="space-y-3 pt-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                Question-wise marks &amp; feedback
              </h3>
              <p className="text-xs text-muted-foreground">
                Open &ldquo;More details&rdquo; on any question to see full
                notes, hover &ldquo;Right answer&rdquo; on wrong/partial
                answers, and type your feedback for the student.
              </p>
            </div>
          </div>
          <DataTable
            compact
            data={questions}
            columns={columns}
            keyExtractor={(q) => q.id}
            searchPlaceholder="Search questions or feedback..."
            defaultSortColumn="questionNumber"
            defaultSortDirection="asc"
            defaultPageSize={10}
            defaultViewMode="grid"
            tableClassName="min-w-[920px]"
            gridClassName="grid grid-cols-1 gap-3"
            renderCard={(q) => (
              <QuestionCard
                key={q.id}
                question={q}
                onScoreChange={handleScoreChange}
                onNotesChange={handleNotesChange}
              />
            )}
            emptyTitle="No checked answers found"
            emptyDescription="No questions match your search."
          />
        </TabsContent>

        <TabsContent value="finalize" className="space-y-5 pt-1">
          <div className="rounded-md border border-border bg-secondary/60 p-4 text-xs leading-relaxed text-foreground dark:border-blue-900 dark:bg-blue-950/40 dark:text-slate-200">
            Any overall note you enter here will appear on the student&apos;s
            result page along with your question-wise feedback.
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground">
              Overall teacher note
            </Label>
            <Textarea
              value={adminNotes}
              onChange={(event) => {
                setDirty(true)
                setAdminNotes(event.target.value)
              }}
              placeholder="Write an overall note or remarks for this student..."
              rows={6}
              className="rounded-md text-sm"
            />
          </div>
        </TabsContent>
      </Tabs>

      <Separator />
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t bg-card p-2">
        <p className="text-xs text-muted-foreground">
          Total marks:{" "}
          <span className="font-bold text-foreground">
            {calculatedTotal} / {effectiveMaxMarks} ({percentage}%)
          </span>
        </p>
        <Button
          type="submit"
          disabled={loading}
          className="h-10 w-full rounded-md bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary/90 sm:w-auto"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="mr-2 h-4 w-4" />
          )}{" "}
          Save Marks &amp; Feedback
        </Button>
      </div>
    </form>
  )
}

function QuestionFeedbackCell({ question }: { question: ReviewQuestion }) {
  const [open, setOpen] = useState(false)
  const status = getSimpleAnswerStatus(question)
  const lostMarks = Number(question.marksAwarded) < Number(question.maxMarks)
  const rightAnswerText =
    question.correctAnswer?.trim() ||
    question.examinerExpectation ||
    "Core concepts and clear explanation."
  const handwritingText =
    question.handwritingFeedback?.trim() ||
    (question.isLegible === false
      ? "Handwriting was hard to read; student advised to improve spacing and clarity."
      : null)

  return (
    <div className="max-w-[460px] space-y-2 leading-relaxed">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge
          variant="outline"
          className={cn(
            "rounded-sm text-[11px] font-semibold",
            status.badgeClass
          )}
        >
          {status.label}
        </Badge>
        {question.isLegible === false && (
          <Badge
            variant="outline"
            className="rounded-sm border-amber-200 bg-amber-50 text-[10px] font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
          >
            Hard to read
          </Badge>
        )}
        {lostMarks && (
          <ExpectedAnswerTooltip
            questionNumber={question.questionNumber}
            expectedAnswer={rightAnswerText}
            missingPoints={question.missingConcepts}
            compact
          />
        )}
      </div>

      <p className="text-xs font-medium text-foreground sm:text-sm">
        {question.feedback}
      </p>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="inline-flex min-h-8 items-center gap-1 rounded-sm px-1.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10"
          >
            <span>{open ? "Hide details" : "More details"}</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                open && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 space-y-2 rounded-md border border-border bg-muted/30 p-3 text-xs">
          <p className="rounded-sm border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <b>Right answer:</b> {rightAnswerText}
          </p>
          {handwritingText && (
            <p
              className={cn(
                "rounded-sm border px-2.5 py-1.5",
                question.isLegible === false
                  ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                  : "border-border bg-background text-muted-foreground"
              )}
            >
              <b className="text-foreground">Handwriting:</b> {handwritingText}
            </p>
          )}
          {question.missingConcepts && (
            <p className="rounded-sm border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <b>Missing:</b> {question.missingConcepts}
            </p>
          )}
          <p className="text-muted-foreground">
            <b className="text-foreground">Score reason:</b>{" "}
            {question.scoreExplanation || question.feedback}
          </p>
          <p className="text-emerald-800 dark:text-emerald-300">
            <b>What went right:</b> {question.strengths || "Not recorded"}
          </p>
          <p className="text-foreground dark:text-indigo-300">
            <b>How to improve:</b>{" "}
            {question.improvementAdvice || "Review the missing points."}
          </p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

function SummaryMetric({
  label,
  value,
  valueClass = "text-primary",
}: {
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <div className="px-4 py-4 sm:px-5">
      <span className="block text-[11px] font-semibold text-muted-foreground">
        {label}
      </span>
      <span className={`mt-1 block text-2xl font-extrabold ${valueClass}`}>
        {value}
      </span>
    </div>
  )
}

function QuestionCard({
  question,
  onScoreChange,
  onNotesChange,
}: {
  question: ReviewQuestion
  onScoreChange: (id: string, score: number, max: number) => void
  onNotesChange: (id: string, notes: string) => void
}) {
  return (
    <div className="space-y-3 rounded-md border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-extrabold text-primary">
          {question.questionNumber}
        </span>
        <Badge variant="outline" className="text-xs">
          Max: {question.maxMarks} Marks
        </Badge>
      </div>
      <div className="space-y-1">
        <Label className="text-xs font-bold">Marks given</Label>
        <Input
          type="number"
          step={0.5}
          min={0}
          max={question.maxMarks}
          value={question.marksAwarded}
          onChange={(event) =>
            onScoreChange(
              question.id,
              Number(event.target.value) || 0,
              question.maxMarks
            )
          }
          className="h-10 rounded-md font-bold text-primary"
        />
      </div>
      <div className="space-y-1.5 border-t border-border pt-2.5">
        <span className="text-[11px] font-semibold text-muted-foreground">
          Feedback
        </span>
        <QuestionFeedbackCell question={question} />
      </div>
      <div className="space-y-1 border-t border-border pt-2.5">
        <Label className="text-xs font-bold">Teacher feedback</Label>
        <Textarea
          value={question.adminNotes || ""}
          onChange={(event) => onNotesChange(question.id, event.target.value)}
          placeholder="Write feedback for the student..."
          rows={2}
          className="min-h-[64px] rounded-md text-xs"
        />
      </div>
    </div>
  )
}
