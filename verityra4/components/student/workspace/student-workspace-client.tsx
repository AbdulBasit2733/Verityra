"use client"

import * as React from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { Accordion } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FormattedDate } from "@/components/ui/date-picker"
import { toast } from "@/components/ui/sonner"
import { buildQuestionBreakdownTree } from "@/lib/ai/question-breakdown"
import { getSimpleAnswerStatus } from "@/components/shared/expected-answer-tooltip"
import { EvaluationQuestionCard } from "@/components/student/evaluations/evaluation-question-card"
import type { QuestionFilterValue } from "@/components/student/evaluations/evaluation-score-summary"
import type { StudentEvaluationQuestion } from "@/components/student/evaluations/types"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
  Clock3,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  Grid2x2,
  Info,
  Layers,
  Lock,
  MessageSquareQuote,
  PenLine,
  Printer,
  Search,
  UploadCloud,
  XCircle,
} from "lucide-react"

const SubmissionUploadForm = dynamic(
  () =>
    import("@/components/student/workspace/submission-upload-form").then(
      (m) => m.SubmissionUploadForm
    ),
  {
    loading: () => (
      <div className="rounded-md border border-border bg-card p-8 text-center text-xs text-muted-foreground shadow-none">
        Loading submission upload interface...
      </div>
    ),
  }
)

export interface WorkspaceQuestionScore {
  id: string
  questionNumber: string
  maxMarks: number
  marksAwarded: number
  feedback: string
  missingConcepts: string | null
  scoreBand?: string
  scoreExplanation?: string
  strengths?: string
  examinerExpectation?: string
  correctAnswer?: string | null
  handwritingFeedback?: string | null
  adminNotes?: string | null
  improvementAdvice?: string
  isLegible: boolean
  isUncertain?: boolean
}

export interface WorkspaceSubmissionItem {
  id: string
  attemptNumber: number
  status: string
  fileUrl: string | null
  submittedAt: string
  evaluation: {
    id: string
    totalMarksAwarded: number
    maxMarks: number
    percentage: number
    generalFeedback: string
    handwritingFeedback?: string | null
    adminNotes?: string | null
    legibilityWarning: boolean
    uncertaintyFlag: boolean
    questions: WorkspaceQuestionScore[]
  } | null
  evaluationRuns?: Array<{
    id: string
    runNumber: number
    trigger: string
    status: string
    totalMarksAwarded: number
    maxMarks: number
    generalFeedback?: string | null
    handwritingFeedback?: string | null
    legibilityWarning?: boolean
    uncertaintyFlag?: boolean
    questions: WorkspaceQuestionScore[]
  }>
}

export interface WorkspaceResourceItem {
  id: string
  title: string
  fileUrl: string
}

export interface WorkspaceChildSubjectTest {
  id: string
  title: string
  subject: string
  maxMarks: number
  durationMinutes?: number
  attemptsUsed?: number
  maxAttempts?: number
  latestMarksAwarded?: number | null
}

function toStudentEvaluationQuestion(
  q: WorkspaceQuestionScore
): StudentEvaluationQuestion {
  return {
    id: q.id,
    questionNumber: q.questionNumber,
    maxMarks: q.maxMarks,
    marksAwarded: q.marksAwarded,
    scoreBand: q.scoreBand || "PARTIAL",
    feedback: q.feedback,
    scoreExplanation: q.scoreExplanation || null,
    strengths: q.strengths || "No specific strengths recorded.",
    missingConcepts: q.missingConcepts,
    improvementAdvice:
      q.improvementAdvice ||
      "Review the missing concepts and strengthen your explanation.",
    examinerExpectation:
      q.examinerExpectation ||
      "Address the core concepts, steps, and key points required by the question.",
    correctAnswer: q.correctAnswer || null,
    handwritingFeedback: q.handwritingFeedback || null,
    adminNotes: q.adminNotes || null,
    isLegible: q.isLegible,
    isUncertain: Boolean(q.isUncertain),
  }
}

export function StudentWorkspaceClient({
  testSeriesId,
  title,
  seriesTitle,
  subjectName,
  childSubjectTests = [],
  submissionsBlockedReason = null,
  maxMarks,
  durationMinutes,
  studentInstructions,
  attemptsUsed,
  maxAttempts,
  papers,
  templates,
  modelAnswers = [],
  hasLockedModelAnswer = false,
  submissions,
}: {
  testSeriesId: string
  title: string
  seriesTitle?: string | null
  subjectName?: string | null
  childSubjectTests?: WorkspaceChildSubjectTest[]
  submissionsBlockedReason?: string | null
  maxMarks: number
  durationMinutes?: number
  studentInstructions: string
  attemptsUsed: number
  maxAttempts: number
  papers: WorkspaceResourceItem[]
  templates: WorkspaceResourceItem[]
  modelAnswers?: WorkspaceResourceItem[]
  hasLockedModelAnswer?: boolean
  submissions: WorkspaceSubmissionItem[]
}) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const isMultiSubjectHub = childSubjectTests.length > 1
  const attemptsRemaining = Math.max(0, maxAttempts - attemptsUsed)

  const attemptFromUrl = searchParams.get("attempt")
  const defaultAttempt = submissions[0]?.attemptNumber || 1
  const selectedAttemptNumber = attemptFromUrl
    ? parseInt(attemptFromUrl, 10)
    : defaultAttempt

  const setSelectedAttemptNumber = React.useCallback(
    (attemptNumber: number) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("attempt", attemptNumber.toString())
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [searchParams, router, pathname]
  )

  React.useEffect(() => {
    if (
      submissions.length > 0 &&
      !submissions.some((s) => s.attemptNumber === selectedAttemptNumber)
    ) {
      setSelectedAttemptNumber(submissions[0].attemptNumber)
    }
  }, [submissions, selectedAttemptNumber, setSelectedAttemptNumber])

  const activeSubmission =
    submissions.find((s) => s.attemptNumber === selectedAttemptNumber) ||
    submissions[0]
  const [activeTab, setActiveTab] = React.useState<string>(
    isMultiSubjectHub
      ? "subjects"
      : submissions.length > 0
        ? "evaluations"
        : "upload"
  )
  const [selectedRunNumber, setSelectedRunNumber] = React.useState<
    number | null
  >(null)
  const selectedRun = activeSubmission?.evaluationRuns?.find(
    (run) => run.runNumber === selectedRunNumber
  )

  const reportQuestions = React.useMemo(
    () =>
      selectedRun?.questions || activeSubmission?.evaluation?.questions || [],
    [selectedRun, activeSubmission]
  )

  const activeTotalAwarded =
    selectedRun?.totalMarksAwarded ??
    activeSubmission?.evaluation?.totalMarksAwarded ??
    0
  const activeMaxMarks =
    selectedRun?.maxMarks ?? activeSubmission?.evaluation?.maxMarks ?? maxMarks
  const activePercentage =
    activeMaxMarks > 0
      ? Number(((activeTotalAwarded / activeMaxMarks) * 100).toFixed(1))
      : activeSubmission?.evaluation?.percentage ?? 0
  const activeGeneralFeedback =
    selectedRun?.generalFeedback?.trim() ||
    activeSubmission?.evaluation?.generalFeedback ||
    ""
  const activeHandwritingFeedback =
    selectedRun?.handwritingFeedback?.trim() ||
    activeSubmission?.evaluation?.handwritingFeedback?.trim() ||
    ""
  const activeLegibilityWarning = Boolean(
    selectedRun?.legibilityWarning ??
      activeSubmission?.evaluation?.legibilityWarning
  )

  const [downloadingUrl, setDownloadingUrl] = React.useState<string | null>(null)

  const handleResourceDownload = React.useCallback(
    async (fileUrl: string, titleFallback: string) => {
      if (!fileUrl) return
      const targetUrl = fileUrl.includes("?")
        ? `${fileUrl}&download=1`
        : `${fileUrl}?download=1`

      setDownloadingUrl(fileUrl)
      try {
        const res = await fetch(targetUrl)
        if (!res.ok) {
          let errMsg = "This document could not be downloaded."
          try {
            const payload = await res.json()
            if (payload?.error) errMsg = payload.error
          } catch {
            // Non-JSON error response
          }
          toast.error("Download Unavailable", { description: errMsg })
          return
        }

        const blob = await res.blob()
        const disposition = res.headers.get("Content-Disposition") || ""
        const match = disposition.match(/filename="?([^";]+)"?/i)
        const filename =
          match?.[1] ||
          `${titleFallback.replace(/[^\w.-]+/g, "_").slice(0, 60) || "document"}.pdf`

        const blobUrl = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = blobUrl
        a.download = filename
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
      } catch {
        toast.error("Download Failed", {
          description:
            "Network error while downloading the document. Please try again.",
        })
      } finally {
        setDownloadingUrl(null)
      }
    },
    []
  )

  const resolvedPapers = papers.filter((p) => Boolean(p.fileUrl))
  const resolvedTemplates = templates.filter((t) => Boolean(t.fileUrl))
  const resolvedModelAnswers = modelAnswers.filter((m) => Boolean(m.fileUrl))
  const isDemoWorkspace =
    testSeriesId.startsWith("demo-") ||
    testSeriesId.startsWith("cbse-") ||
    testSeriesId === "test-1"

  const [questionQuery, setQuestionQuery] = React.useState("")
  const [statusFilter, setStatusFilter] =
    React.useState<QuestionFilterValue>("ALL")
  const activeReportKey = `${activeSubmission?.id || "none"}:${selectedRunNumber ?? "latest"}`
  const [openIdsByReport, setOpenIdsByReport] = React.useState<
    Record<string, string[]>
  >({})
  const openIds = React.useMemo(
    () =>
      openIdsByReport[activeReportKey] ??
      reportQuestions.slice(0, 2).map((q) => q.id),
    [openIdsByReport, activeReportKey, reportQuestions]
  )
  const setOpenIds = React.useCallback(
    (updater: string[] | ((prev: string[]) => string[])) => {
      setOpenIdsByReport((prevMap) => {
        const current =
          prevMap[activeReportKey] ??
          reportQuestions.slice(0, 2).map((q) => q.id)
        const next =
          typeof updater === "function" ? updater(current) : updater
        return { ...prevMap, [activeReportKey]: next }
      })
    },
    [activeReportKey, reportQuestions]
  )

  const counts = React.useMemo(() => {
    let correct = 0
    let partial = 0
    let wrong = 0
    for (const q of reportQuestions) {
      const s = getSimpleAnswerStatus(q)
      if (s.key === "CORRECT") correct += 1
      else if (s.key === "PARTIAL") partial += 1
      else wrong += 1
    }
    return { all: reportQuestions.length, correct, partial, wrong }
  }, [reportQuestions])

  const filteredQuestions = React.useMemo(() => {
    const query = questionQuery.trim().toLowerCase()
    return reportQuestions.filter((q) => {
      const s = getSimpleAnswerStatus(q)
      if (statusFilter === "CORRECT" && s.key !== "CORRECT") return false
      if (statusFilter === "PARTIAL" && s.key !== "PARTIAL") return false
      if (
        statusFilter === "WRONG" &&
        s.key !== "WRONG" &&
        s.key !== "SKIPPED"
      ) {
        return false
      }
      if (!query) return true

      const searchable = [
        q.questionNumber,
        q.feedback,
        q.scoreExplanation,
        q.strengths,
        q.missingConcepts,
        q.examinerExpectation,
        q.correctAnswer,
        q.handwritingFeedback,
        q.adminNotes,
        q.improvementAdvice,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return searchable.includes(query)
    })
  }, [reportQuestions, questionQuery, statusFilter])

  const breakdownGroups = React.useMemo(
    () => buildQuestionBreakdownTree(filteredQuestions),
    [filteredQuestions]
  )

  const handwritingQuestions = React.useMemo(
    () =>
      [...reportQuestions].sort(
        (a, b) => Number(a.isLegible) - Number(b.isLegible)
      ),
    [reportQuestions]
  )

  const unclearCount = React.useMemo(
    () => reportQuestions.filter((q) => !q.isLegible).length,
    [reportQuestions]
  )

  const needsHandwritingWork = activeLegibilityWarning || unclearCount > 0

  const allExpanded =
    filteredQuestions.length > 0 &&
    filteredQuestions.every((q) => openIds.includes(q.id))

  function toggleExpandAll() {
    if (allExpanded) {
      setOpenIds([])
    } else {
      setOpenIds(filteredQuestions.map((q) => q.id))
    }
  }

  function handleSelectFilter(filter: QuestionFilterValue) {
    setStatusFilter(filter)
    setActiveTab("evaluations")
  }

  function jumpToQuestion(questionId: string) {
    setStatusFilter("ALL")
    setQuestionQuery("")
    setActiveTab("evaluations")
    setOpenIds((prev) =>
      prev.includes(questionId) ? prev : [...prev, questionId]
    )
    setTimeout(() => {
      const el = document.getElementById(`eval-q-${questionId}`)
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }, 60)
  }

  return (
    <div className="w-full space-y-3">
      {/* 1. COMPACT FULL-WIDTH COMMAND HEADER */}
      <div className="flex flex-col gap-3 rounded-md border border-border bg-card px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/student/tests">
            <Button
              variant="outline"
              size="sm"
              aria-label="Back to My Tests"
              className="h-9 w-9 shrink-0 p-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-extrabold tracking-tight text-foreground sm:text-lg lg:text-xl">
                {title}
              </h1>
              {isMultiSubjectHub && (
                <Badge
                  variant="outline"
                  className="gap-1 rounded-sm border-blue-200 bg-blue-50/80 px-2 py-0 text-[11px] font-bold text-primary dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
                >
                  <Layers className="h-3 w-3" />
                  {childSubjectTests.length} Subject Tests
                </Badge>
              )}
              {subjectName && (
                <Badge
                  variant="secondary"
                  className="rounded-sm px-2 py-0 text-[11px] font-bold"
                >
                  {subjectName}
                </Badge>
              )}
              <Badge
                variant="outline"
                className="gap-1 rounded-sm px-2 py-0 text-[11px] font-semibold"
              >
                <Award className="h-3 w-3 text-primary" />
                {maxMarks} Marks
              </Badge>
              {!isMultiSubjectHub && (
                <Badge
                  variant={
                    attemptsRemaining === 0 ? "destructive" : "outline"
                  }
                  className="gap-1 rounded-sm px-2 py-0 text-[11px] font-semibold"
                >
                  Attempt {attemptsUsed} of {maxAttempts} ({attemptsRemaining}{" "}
                  left)
                </Badge>
              )}
            </div>
            {seriesTitle && (
              <p className="truncate text-xs text-muted-foreground">
                {childSubjectTests.length > 1 ? seriesTitle : `Series: ${seriesTitle}`}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {resolvedPapers[0]?.fileUrl && !isMultiSubjectHub && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={downloadingUrl === resolvedPapers[0].fileUrl}
              onClick={() =>
                handleResourceDownload(
                  resolvedPapers[0].fileUrl,
                  resolvedPapers[0].title
                )
              }
              className="h-9 gap-1.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingUrl === resolvedPapers[0].fileUrl
                ? "Downloading..."
                : "Question Paper"}
            </Button>
          )}

          {resolvedModelAnswers[0]?.fileUrl && !isMultiSubjectHub && (
            <Button
              render={
                <a
                  href={resolvedModelAnswers[0].fileUrl}
                  target="_blank"
                  rel="noreferrer"
                />
              }
              size="sm"
              className="h-9 gap-1.5 bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              Model Answer Sheet
            </Button>
          )}

          {activeSubmission?.id && !isMultiSubjectHub && (
            <Button
              render={
                <Link href={`/student/evaluations/${activeSubmission.id}`} />
              }
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-xs font-semibold"
            >
              Full Result View
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* 2. UNIFIED ATTEMPT & BOOKLET ACTION STRIP */}
      {!isMultiSubjectHub && (
        <div className="flex flex-col gap-2.5 rounded-md border border-border bg-card px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="mr-1 shrink-0 text-xs font-bold text-muted-foreground">
              Attempts:
            </span>
            {Array.from({ length: maxAttempts }, (_, i) => i + 1).map(
              (attemptNumber) => {
                const sub = submissions.find(
                  (s) => s.attemptNumber === attemptNumber
                )
                const isSelected = attemptNumber === selectedAttemptNumber
                const isAvailable = attemptNumber <= attemptsUsed + 1
                const isEvaluated = Boolean(sub?.evaluation)

                return (
                  <Button
                    key={attemptNumber}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    disabled={!isAvailable && !sub}
                    onClick={() => setSelectedAttemptNumber(attemptNumber)}
                    className={cn(
                      "h-8 shrink-0 gap-1.5 rounded-md px-3 text-xs font-bold",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : isEvaluated
                          ? "border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-400"
                          : !isAvailable
                            ? "cursor-not-allowed border-dashed opacity-45"
                            : ""
                    )}
                  >
                    {isEvaluated ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                    ) : !isAvailable ? (
                      <Lock className="h-3 w-3 shrink-0" />
                    ) : null}
                    <span>Attempt #{attemptNumber}</span>
                    {sub?.evaluation && (
                      <span className="font-mono text-[11px] opacity-90">
                        ({sub.evaluation.totalMarksAwarded}/
                        {sub.evaluation.maxMarks})
                      </span>
                    )}
                    {!sub && isAvailable && (
                      <span className="text-[10px] font-normal opacity-75">
                        (Ready)
                      </span>
                    )}
                  </Button>
                )
              }
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {activeSubmission && (
              <span className="text-muted-foreground">
                Submitted{" "}
                <FormattedDate
                  date={activeSubmission.submittedAt}
                  includeTime
                />
              </span>
            )}
            {activeSubmission?.fileUrl && (
              <Button
                render={
                  <a
                    href={activeSubmission.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs font-semibold"
              >
                <Eye className="h-3.5 w-3.5" />
                My Booklet
              </Button>
            )}
            {attemptsRemaining > 0 &&
              !submissionsBlockedReason &&
              activeTab !== "upload" && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setActiveTab("upload")}
                  className="h-8 gap-1.5 text-xs font-semibold"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Submit Attempt
                </Button>
              )}
          </div>
        </div>
      )}

      {/* 3. 12-COLUMN BENTO KPI STRIP (when active attempt is evaluated) */}
      {!isMultiSubjectHub && activeSubmission?.evaluation && (
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-12">
          <button
            type="button"
            onClick={() => handleSelectFilter("ALL")}
            className={cn(
              "col-span-2 flex flex-col justify-between gap-2 rounded-md border bg-card px-4 py-3 text-left transition-colors lg:col-span-4",
              statusFilter === "ALL"
                ? "border-primary ring-1 ring-primary/25"
                : "border-border hover:border-primary/40"
            )}
          >
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="block text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Attempt #{activeSubmission.attemptNumber} Score
                </span>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-heading text-2xl font-extrabold tracking-tight text-primary tabular-nums sm:text-3xl">
                    {activeTotalAwarded}
                  </span>
                  <span className="text-sm font-semibold text-muted-foreground tabular-nums">
                    / {activeMaxMarks}
                  </span>
                </div>
              </div>
              <Badge className="rounded-sm bg-primary/10 px-2 py-0.5 text-xs font-extrabold text-primary tabular-nums hover:bg-primary/15">
                {activePercentage}%
              </Badge>
            </div>
            <div className="space-y-1">
              <Progress value={activePercentage} className="h-2" />
              <p className="text-[11px] text-muted-foreground">
                {counts.all} questions checked · click tiles to filter
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectFilter("CORRECT")}
            className={cn(
              "flex flex-col justify-between rounded-md border px-3.5 py-3 text-left transition-colors lg:col-span-2",
              statusFilter === "CORRECT"
                ? "border-emerald-600 bg-emerald-50/90 ring-1 ring-emerald-600/25 dark:border-emerald-500 dark:bg-emerald-950/60"
                : "border-emerald-200/80 bg-card hover:bg-emerald-50/50 dark:border-emerald-900/60"
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Correct
            </span>
            <div className="mt-1 flex items-baseline justify-between gap-1">
              <span className="text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                {counts.correct}
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                of {counts.all}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectFilter("PARTIAL")}
            className={cn(
              "flex flex-col justify-between rounded-md border px-3.5 py-3 text-left transition-colors lg:col-span-2",
              statusFilter === "PARTIAL"
                ? "border-amber-600 bg-amber-50/90 ring-1 ring-amber-600/25 dark:border-amber-500 dark:bg-amber-950/60"
                : "border-amber-200/80 bg-card hover:bg-amber-50/50 dark:border-amber-900/60"
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              <Clock3 className="h-3.5 w-3.5 shrink-0" />
              Partial
            </span>
            <div className="mt-1 flex items-baseline justify-between gap-1">
              <span className="text-2xl font-extrabold text-amber-800 tabular-nums dark:text-amber-300">
                {counts.partial}
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                of {counts.all}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectFilter("WRONG")}
            className={cn(
              "flex flex-col justify-between rounded-md border px-3.5 py-3 text-left transition-colors lg:col-span-2",
              statusFilter === "WRONG"
                ? "border-rose-600 bg-rose-50/90 ring-1 ring-rose-600/25 dark:border-rose-500 dark:bg-rose-950/60"
                : "border-rose-200/80 bg-card hover:bg-rose-50/50 dark:border-rose-900/60"
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
              <XCircle className="h-3.5 w-3.5 shrink-0" />
              Wrong / Skipped
            </span>
            <div className="mt-1 flex items-baseline justify-between gap-1">
              <span className="text-2xl font-extrabold text-rose-700 tabular-nums dark:text-rose-300">
                {counts.wrong}
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                of {counts.all}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("handwriting")}
            className={cn(
              "flex flex-col justify-between rounded-md border bg-card px-3.5 py-3 text-left transition-colors lg:col-span-2",
              needsHandwritingWork
                ? "border-amber-300 bg-amber-50/50 hover:bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
                : "border-border hover:border-primary/40"
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
              <PenLine className="h-3.5 w-3.5 shrink-0 text-primary" />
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
      )}

      {/* 4. CONNECTED FULL-WIDTH WORKSTATION FRAME */}
      <div className="rounded-md border border-border bg-card">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-3 sm:px-4">
            <TabsList
              variant="line"
              className="no-scrollbar w-full justify-start overflow-x-auto border-0 bg-transparent sm:w-auto"
            >
              {isMultiSubjectHub && (
                <TabsTrigger
                  value="subjects"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <Layers className="h-4 w-4" />
                  Subject Tests ({childSubjectTests.length})
                </TabsTrigger>
              )}
              {(!isMultiSubjectHub || submissions.length > 0) && (
                <TabsTrigger
                  value="evaluations"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <FileCheck2 className="h-4 w-4" />
                  Answers checked ({submissions.length})
                </TabsTrigger>
              )}
              {!isMultiSubjectHub && activeSubmission?.evaluation && (
                <TabsTrigger
                  value="handwriting"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <PenLine className="h-4 w-4" />
                  Handwriting
                  {needsHandwritingWork && (
                    <span className="ml-1 rounded-sm bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      Tips
                    </span>
                  )}
                </TabsTrigger>
              )}
              {!isMultiSubjectHub && (
                <TabsTrigger
                  value="upload"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <UploadCloud className="h-4 w-4" />
                  Submit Answer Sheet ({attemptsRemaining} left)
                </TabsTrigger>
              )}
              <TabsTrigger
                value="resources"
                className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <FileText className="h-4 w-4" />
                Resources &amp; Instructions
              </TabsTrigger>
            </TabsList>

            {activeTab === "evaluations" &&
              activeSubmission?.evaluation &&
              reportQuestions.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={toggleExpandAll}
                  className="hidden h-8 gap-1.5 text-xs font-semibold sm:inline-flex"
                >
                  {allExpanded ? (
                    <>
                      <ChevronsDownUp className="h-3.5 w-3.5" />
                      Collapse all
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="h-3.5 w-3.5" />
                      Expand all
                    </>
                  )}
                </Button>
              )}
          </div>

          {/* SUBJECT TESTS TAB (for multi-subject bundles) */}
          {isMultiSubjectHub && (
            <TabsContent value="subjects" className="m-0 space-y-4 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Included Subject Tests ({childSubjectTests.length})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Each subject test includes its own question paper, margin
                    sheet, and attempt quota.
                  </p>
                </div>
                <Link href="/student/tests">
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    View all in My Tests
                  </Button>
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {childSubjectTests.map((ct, idx) => {
                  const used = ct.attemptsUsed ?? 0
                  const max = ct.maxAttempts ?? 3
                  const exhausted = used >= max

                  return (
                    <div
                      key={ct.id}
                      className="flex flex-col justify-between gap-3 rounded-md border border-border bg-background p-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-border bg-secondary text-[11px] font-bold tabular-nums text-muted-foreground">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {ct.subject && (
                            <Badge
                              variant="secondary"
                              className="rounded-sm px-2 py-0 text-[11px] font-semibold"
                            >
                              {ct.subject}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-bold text-foreground">
                          {ct.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Award className="h-3.5 w-3.5" />
                            {ct.maxMarks} Marks
                          </span>
                          {ct.durationMinutes ? (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {ct.durationMinutes} Mins
                            </span>
                          ) : null}
                          <span>
                            Attempts: {used}/{max}
                          </span>
                        </div>
                        {ct.latestMarksAwarded != null && (
                          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            Latest: {ct.latestMarksAwarded} / {ct.maxMarks}
                          </p>
                        )}
                      </div>

                      <Link href={`/student/tests/${ct.id}`}>
                        <Button
                          size="sm"
                          variant={exhausted ? "outline" : "default"}
                          className="h-9 w-full gap-1.5 rounded-md text-xs font-semibold"
                        >
                          {exhausted ? (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              View results
                            </>
                          ) : (
                            <>
                              {used > 0 ? "Continue test" : "Open test"}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </Button>
                      </Link>
                    </div>
                  )
                })}
              </div>
            </TabsContent>
          )}

          {/* ANSWERS CHECKED TAB — 12-Col Split Workstation */}
          <TabsContent value="evaluations" className="m-0 p-3.5 sm:p-4">
            {submissions.length === 0 ? (
              <div className="space-y-3 rounded-md border border-dashed border-border bg-background p-8 text-center">
                <p className="text-sm font-bold text-foreground">
                  No answer sheets submitted yet
                </p>
                <p className="mx-auto max-w-md text-xs text-muted-foreground">
                  Download the question paper and answer sheet template from
                  Resources, then upload your completed sheet to get your marks,
                  right answers, and handwriting feedback.
                </p>
                {!isMultiSubjectHub && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveTab("upload")}
                    className="h-9 gap-1.5 text-xs font-semibold"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    Submit your answer sheet
                  </Button>
                )}
              </div>
            ) : !activeSubmission?.evaluation ? (
              <div className="rounded-md border border-border bg-background p-8 text-center text-sm text-muted-foreground">
                Attempt #{activeSubmission?.attemptNumber} is currently being
                checked. Marks, right answers, and handwriting feedback will
                appear here shortly.
              </div>
            ) : (
              <div className="grid items-start gap-4 lg:grid-cols-12">
                {/* Left 8 Cols: Filter Toolbar + Hierarchical Collapsible Question List */}
                <div className="min-w-0 space-y-3 lg:col-span-8">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative min-w-0 flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={questionQuery}
                        onChange={(e) => setQuestionQuery(e.target.value)}
                        placeholder="Search question, right answer, or feedback..."
                        aria-label="Search checked answers"
                        className="h-9 pl-8 text-xs sm:text-sm"
                      />
                    </div>

                    <Select
                      value={statusFilter}
                      onValueChange={(value) =>
                        setStatusFilter(
                          (value as QuestionFilterValue) || "ALL"
                        )
                      }
                    >
                      <SelectTrigger
                        aria-label="Filter answers by result"
                        className="h-9 w-full text-xs sm:w-44"
                      >
                        <SelectValue placeholder="Filter answers" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">
                          All answers ({counts.all})
                        </SelectItem>
                        <SelectItem value="WRONG">
                          Wrong / Skipped ({counts.wrong})
                        </SelectItem>
                        <SelectItem value="PARTIAL">
                          Partial marks ({counts.partial})
                        </SelectItem>
                        <SelectItem value="CORRECT">
                          Correct ({counts.correct})
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    <Select
                      value=""
                      onValueChange={(questionId) => {
                        if (questionId) jumpToQuestion(String(questionId))
                      }}
                    >
                      <SelectTrigger
                        aria-label="Jump to question"
                        className="h-9 w-full text-xs sm:w-40"
                      >
                        <SelectValue placeholder="Jump to Q..." />
                      </SelectTrigger>
                      <SelectContent>
                        {reportQuestions.map((q) => (
                          <SelectItem key={q.id} value={q.id}>
                            {q.questionNumber} ({q.marksAwarded}/{q.maxMarks})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={toggleExpandAll}
                      className="h-9 gap-1.5 text-xs font-semibold sm:hidden"
                    >
                      {allExpanded ? "Collapse all" : "Expand all"}
                    </Button>
                  </div>

                  {breakdownGroups.length === 0 ? (
                    <div className="rounded-md border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
                      No questions match your search or filter.
                    </div>
                  ) : (
                    <Accordion
                      multiple
                      value={openIds}
                      onValueChange={(values) => setOpenIds(values as string[])}
                      className="gap-3"
                    >
                      {breakdownGroups.map((group) => (
                        <div
                          key={group.parentKey}
                          className="space-y-2 rounded-md border border-border bg-muted/20 p-2.5 sm:p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                            <div className="flex items-center gap-2">
                              <Badge className="rounded-sm bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                                {group.parentKey}
                              </Badge>
                              <span className="text-xs font-bold text-foreground sm:text-sm">
                                {group.parentLabel}
                              </span>
                            </div>
                            <span className="text-xs font-extrabold text-primary tabular-nums">
                              {group.awarded} / {group.max} marks (
                              {group.percentage}%)
                            </span>
                          </div>

                          <div className="space-y-2">
                            {group.sections.map((section) => (
                              <div
                                key={`${group.parentKey}-${section.sectionKey ?? "flat"}`}
                                className="space-y-1.5"
                              >
                                {group.hasSections && section.sectionLabel && (
                                  <div className="flex items-center justify-between rounded-sm bg-background/80 px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                                    <span>{section.sectionLabel}</span>
                                    <span className="tabular-nums">
                                      {section.awarded} / {section.max} marks
                                    </span>
                                  </div>
                                )}
                                {section.items.map((leaf) => (
                                  <EvaluationQuestionCard
                                    key={leaf.question.id}
                                    question={toStudentEvaluationQuestion(
                                      leaf.question
                                    )}
                                  />
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </Accordion>
                  )}
                </div>

                {/* Right 4 Cols: Sticky Question Navigator + Summary + Handwriting Snapshot */}
                <aside className="space-y-3 lg:sticky lg:top-20 lg:col-span-4">
                  {reportQuestions.length > 0 && (
                    <div className="rounded-md border border-border bg-background p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                          <Grid2x2 className="h-3.5 w-3.5 text-primary" />
                          Question navigator
                        </p>
                        <span className="text-[11px] text-muted-foreground">
                          Click to open
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-5">
                        {reportQuestions.map((q) => {
                          const s = getSimpleAnswerStatus(q)
                          const isOpen = openIds.includes(q.id)
                          const tileTone =
                            s.key === "CORRECT"
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : s.key === "PARTIAL"
                                ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                                : "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => jumpToQuestion(q.id)}
                              title={`${q.questionNumber}: ${q.marksAwarded}/${q.maxMarks} marks (${s.label})`}
                              className={cn(
                                "flex min-h-10 flex-col items-center justify-center rounded-sm border px-1 py-1 font-mono text-[11px] font-bold transition-all",
                                tileTone,
                                isOpen && "ring-2 ring-primary ring-offset-1"
                              )}
                            >
                              <span className="max-w-full truncate">
                                {q.questionNumber}
                              </span>
                              <span className="text-[9px] font-semibold opacity-80 tabular-nums">
                                {q.marksAwarded}/{q.maxMarks}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2.5 rounded-md border border-border bg-background p-3.5">
                    <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Overall feedback
                    </p>
                    <p className="text-xs leading-relaxed text-foreground sm:text-sm">
                      {activeGeneralFeedback}
                    </p>

                    {activeSubmission.evaluation.adminNotes?.trim() && (
                      <div className="rounded-sm border border-blue-200 bg-blue-50/70 p-2.5 text-xs leading-relaxed text-foreground dark:border-blue-900 dark:bg-blue-950/40">
                        <p className="flex items-center gap-1 font-bold text-primary dark:text-blue-300">
                          <MessageSquareQuote className="h-3.5 w-3.5" />
                          Teacher&apos;s note
                        </p>
                        <p className="mt-1 whitespace-pre-line">
                          {activeSubmission.evaluation.adminNotes}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 rounded-md border border-border bg-background p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        <PenLine className="h-3.5 w-3.5 text-primary" />
                        Handwriting snapshot
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("handwriting")}
                        className="text-[11px] font-semibold text-primary hover:underline"
                      >
                        Full report →
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-foreground">
                      {activeHandwritingFeedback ||
                        (needsHandwritingWork
                          ? "Some answers were slightly hard to read. Open the Handwriting tab for spacing and clarity tips."
                          : "Your handwriting was clear and easy to follow across the sheet.")}
                    </p>
                  </div>

                  {(activeSubmission.evaluationRuns?.length || 0) > 1 && (
                    <div className="space-y-2 rounded-md border border-border bg-background p-3.5">
                      <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        Check history
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={
                            selectedRunNumber === null ? "default" : "outline"
                          }
                          onClick={() => setSelectedRunNumber(null)}
                          className="h-8 text-xs"
                        >
                          Latest
                        </Button>
                        {(activeSubmission.evaluationRuns || []).map((run) => (
                          <Button
                            key={run.id}
                            type="button"
                            size="sm"
                            variant={
                              selectedRunNumber === run.runNumber
                                ? "default"
                                : "outline"
                            }
                            onClick={() => setSelectedRunNumber(run.runNumber)}
                            className="h-8 text-xs"
                          >
                            Check #{run.runNumber}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </aside>
              </div>
            )}
          </TabsContent>

          {/* HANDWRITING TAB — 5 / 7 Full-Width Split */}
          {!isMultiSubjectHub && activeSubmission?.evaluation && (
            <TabsContent value="handwriting" className="m-0 p-3.5 sm:p-4">
              <div className="grid items-start gap-4 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  <div className="space-y-3 rounded-md border border-border bg-background p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PenLine className="h-4 w-4 text-primary" />
                        <h2 className="text-sm font-bold text-foreground">
                          Overall handwriting &amp; presentation
                        </h2>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          needsHandwritingWork
                            ? "border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                            : "border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                        }
                      >
                        {needsHandwritingWork
                          ? "Needs handwriting improvement"
                          : "Clear handwriting"}
                      </Badge>
                    </div>

                    <p className="text-sm leading-6 text-foreground">
                      {activeHandwritingFeedback ||
                        (needsHandwritingWork
                          ? "Parts of your answer sheet were hard to read. Improving handwriting clarity and spacing will help ensure every step you write earns full marks."
                          : "Your handwriting was clear and readable across the sheet. Keep using neat spacing, clear margins, and underlined final answers.")}
                    </p>
                  </div>

                  <div className="rounded-md border border-amber-200 bg-amber-50/70 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      Handwriting &amp; presentation checklist
                    </p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-5">
                      <li>
                        Leave clean space between words, lines, and separate
                        formula steps.
                      </li>
                      <li>
                        Use a dark blue or black pen so scanned pages stay high
                        contrast.
                      </li>
                      <li>
                        Strike out mistakes with one neat horizontal line
                        instead of overwriting letters.
                      </li>
                      <li>
                        Write question numbers inside the left margin and box or
                        underline final answers.
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="rounded-md border border-border bg-background p-4 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                    <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Question-by-question handwriting notes
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      {unclearCount > 0
                        ? `${unclearCount} marked hard to read`
                        : "All answers readable"}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {handwritingQuestions.map((q) => {
                      const note =
                        q.handwritingFeedback?.trim() ||
                        (q.isLegible
                          ? "Handwriting is clear and easy to follow."
                          : "Handwriting in this answer was hard to read. Leave wider spacing between words and lines and avoid overwriting.")
                      return (
                        <div
                          key={q.id}
                          className={cn(
                            "space-y-1.5 rounded-md border p-3",
                            q.isLegible
                              ? "border-border bg-card"
                              : "border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/40"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => jumpToQuestion(q.id)}
                              className="font-mono text-xs font-extrabold text-primary hover:underline"
                            >
                              {q.questionNumber}
                            </button>
                            <Badge
                              variant="outline"
                              className={
                                q.isLegible
                                  ? "border-emerald-200 bg-emerald-50 px-1.5 py-0 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                                  : "border-amber-200 bg-amber-100 px-1.5 py-0 text-[10px] font-semibold text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300"
                              }
                            >
                              {q.isLegible ? (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" /> Clear
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3" /> Hard to
                                  read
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
              </div>
            </TabsContent>
          )}

          {/* UPLOAD TAB — 8 / 4 Full-Width Split */}
          {!isMultiSubjectHub && (
            <TabsContent value="upload" className="m-0 p-3.5 sm:p-4">
              {submissionsBlockedReason ? (
                <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 sm:text-sm dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Answer sheet submission unavailable
                    </p>
                    <p className="text-xs leading-relaxed opacity-90">
                      {submissionsBlockedReason}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid items-start gap-4 lg:grid-cols-12">
                  <div id="submission-upload-box" className="lg:col-span-8">
                    <SubmissionUploadForm
                      testSeriesId={testSeriesId}
                      subjectTestTitle={title}
                      attemptsUsed={attemptsUsed}
                      maxAttempts={maxAttempts}
                    />
                  </div>
                  <aside className="space-y-3 lg:col-span-4">
                    <div className="space-y-2.5 rounded-md border border-border bg-background p-4">
                      <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        Before you upload
                      </h3>
                      <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-foreground">
                        <li>
                          Write question numbers clearly inside the left margin.
                        </li>
                        <li>
                          Scan pages upright in order into a single clear PDF
                          (max 10 MB).
                        </li>
                        <li>
                          {durationMinutes
                            ? `Recommended writing time: ${durationMinutes} minutes.`
                            : "Write neatly with dark blue or black ink."}
                        </li>
                      </ul>
                    </div>

                    {resolvedPapers[0]?.fileUrl && (
                      <div className="space-y-2 rounded-md border border-border bg-background p-4">
                        <p className="text-xs font-bold text-foreground">
                          Need the question paper or template?
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleResourceDownload(
                                resolvedPapers[0].fileUrl,
                                resolvedPapers[0].title
                              )
                            }
                            className="h-8 gap-1.5 text-xs font-semibold"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Question Paper
                          </Button>
                          {resolvedTemplates[0]?.fileUrl && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleResourceDownload(
                                  resolvedTemplates[0].fileUrl,
                                  resolvedTemplates[0].title
                                )
                              }
                              className="h-8 gap-1.5 text-xs font-semibold"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              Margin Sheet
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </aside>
                </div>
              )}
            </TabsContent>
          )}

          {/* RESOURCES & INSTRUCTIONS TAB — Full-Width Grid */}
          <TabsContent value="resources" className="m-0 space-y-4 p-3.5 sm:p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {/* 1. Official Question Paper Downloads */}
              <div className="flex flex-col justify-between space-y-4 rounded-md border border-border bg-background p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                      <FileText className="h-4 w-4 text-primary" />
                      Official Question Paper PDF
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-blue-200 bg-blue-50/60 text-[10px] font-semibold text-primary dark:bg-blue-950/60 dark:text-blue-300"
                    >
                      Exam Paper
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Download or preview the question paper and solve all
                    questions sequentially under timed conditions.
                  </p>
                </div>

                <div className="divide-y divide-border border-t border-border pt-1">
                  {resolvedPapers.length > 0 ? (
                    resolvedPapers.map((paper) => (
                      <div
                        key={paper.id}
                        className="flex flex-col justify-between gap-2.5 py-3 text-xs sm:flex-row sm:items-center"
                      >
                        <span
                          className="truncate font-semibold text-foreground"
                          title={paper.title}
                        >
                          {paper.title}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          <a
                            href={paper.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                          >
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            Preview
                          </a>
                          <button
                            type="button"
                            disabled={downloadingUrl === paper.fileUrl}
                            onClick={() =>
                              handleResourceDownload(paper.fileUrl, paper.title)
                            }
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {downloadingUrl === paper.fileUrl
                              ? "Downloading..."
                              : "Download"}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-xs text-muted-foreground">
                      Question paper has not been uploaded yet.
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Prescribed Margin Template Downloads */}
              <div className="flex flex-col justify-between space-y-4 rounded-md border border-border bg-background p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                      <Printer className="h-4 w-4 text-primary" />
                      Margin Answer Sheet Template
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-emerald-200 bg-emerald-50/60 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      Printable A4
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Print this ruled margin booklet so your handwritten answers
                    match examination proportions and margin rules.
                  </p>
                </div>

                <div className="divide-y divide-border border-t border-border pt-1">
                  {resolvedTemplates.length > 0 ? (
                    resolvedTemplates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="flex flex-col justify-between gap-2.5 py-3 text-xs sm:flex-row sm:items-center"
                      >
                        <span
                          className="truncate font-semibold text-foreground"
                          title={tpl.title}
                        >
                          {tpl.title}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          <a
                            href={tpl.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                          >
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            Preview
                          </a>
                          <button
                            type="button"
                            disabled={downloadingUrl === tpl.fileUrl}
                            onClick={() =>
                              handleResourceDownload(tpl.fileUrl, tpl.title)
                            }
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-60"
                          >
                            <Printer className="h-3.5 w-3.5 text-primary" />
                            {downloadingUrl === tpl.fileUrl
                              ? "Downloading..."
                              : "Print / Save"}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-xs text-muted-foreground">
                      No separate margin template attached — standard A4 ruled
                      margin sheets may be used.
                    </p>
                  )}
                </div>
              </div>

              {/* 3. Model Answer Sheet */}
              {(resolvedModelAnswers.length > 0 || hasLockedModelAnswer) && (
                <div className="flex flex-col justify-between space-y-4 rounded-md border border-border bg-background p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                        <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        Model Answer Sheet
                      </h3>
                      <Badge
                        variant="outline"
                        className={
                          resolvedModelAnswers.length > 0
                            ? "border-emerald-200 bg-emerald-50/60 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "border-border bg-muted text-[10px] font-semibold text-muted-foreground"
                        }
                      >
                        {resolvedModelAnswers.length > 0
                          ? "Unlocked"
                          : "After Submission"}
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {resolvedModelAnswers.length > 0
                        ? "Compare your answers against the official model answer sheet to see the ideal structure and steps."
                        : "The model answer sheet unlocks automatically once you submit your answer sheet."}
                    </p>
                  </div>

                  <div className="divide-y divide-border border-t border-border pt-1">
                    {resolvedModelAnswers.length > 0 ? (
                      resolvedModelAnswers.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col justify-between gap-2.5 py-3 text-xs sm:flex-row sm:items-center"
                        >
                          <span
                            className="truncate font-semibold text-foreground"
                            title={item.title}
                          >
                            {item.title}
                          </span>
                          <div className="flex shrink-0 items-center gap-2">
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                            >
                              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                              Preview
                            </a>
                            <button
                              type="button"
                              disabled={downloadingUrl === item.fileUrl}
                              onClick={() =>
                                handleResourceDownload(item.fileUrl, item.title)
                              }
                              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                            >
                              <Download className="h-3.5 w-3.5" />
                              {downloadingUrl === item.fileUrl
                                ? "Downloading..."
                                : "Download"}
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center gap-2 py-4 text-xs font-medium text-muted-foreground">
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                        <span>Submit your answer sheet to unlock this file.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 4. Benchmark Sample Answer Sheet (demo/dev) */}
              {isDemoWorkspace && (
                <div className="flex flex-col justify-between space-y-4 rounded-md border border-border bg-background p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                        <BookOpen className="h-4 w-4 text-primary" />
                        Benchmark Sample Answer Sheet
                      </h3>
                      <Badge
                        variant="outline"
                        className="border-amber-200 bg-amber-50/60 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                      >
                        Model 73.8%
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Inspect a verified handwritten booklet showing structured
                      headings and clean margin discipline.
                    </p>
                  </div>

                  <div className="divide-y divide-border border-t border-border pt-1">
                    <div className="flex flex-col justify-between gap-2.5 py-3 text-xs sm:flex-row sm:items-center">
                      <span className="truncate font-semibold text-foreground">
                        CBSE Class 10 Maths Benchmark Booklet (PDF)
                      </span>
                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href="/api/files/download?file=submissions/demo/sample-attempt.pdf"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                        >
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                          Preview
                        </a>
                        <a
                          href="/api/files/download?file=submissions/demo/sample-attempt.pdf&download=1"
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 rounded-md border border-border bg-background p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Info className="h-4 w-4 text-primary" />
                Candidate Examination Instructions
              </h3>
              <p className="text-xs leading-relaxed whitespace-pre-line text-muted-foreground sm:text-sm">
                {studentInstructions}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
