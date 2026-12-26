"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Grid2x2,
  LayoutDashboard,
  Lightbulb,
  MessageSquareQuote,
  PenLine,
  Search,
} from "lucide-react"
import { Accordion } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ExpectedAnswerTooltip,
  getSimpleAnswerStatus,
} from "@/components/shared/expected-answer-tooltip"
import { cn } from "@/lib/utils"
import { EvaluationQuestionCard } from "./evaluation-question-card"
import {
  EvaluationScoreSummary,
  EvaluationSummaryPanel,
  type QuestionFilterValue,
} from "./evaluation-score-summary"
import { EvaluationStatusBadge } from "./evaluation-status-badge"
import type { StudentEvaluationDetail } from "./types"

export function StudentEvaluationDetailClient({
  detail,
  submissionFileUrl,
}: {
  detail: StudentEvaluationDetail
  submissionFileUrl?: string | null
}) {
  const evaluation = detail.evaluation
  const questions = React.useMemo(
    () => evaluation?.questions || [],
    [evaluation?.questions]
  )
  React.useEffect(() => {
    if (!detail.evaluation) return
    try {
      const previous =
        sessionStorage.getItem("izone-reviewed")?.split(",") || []
      sessionStorage.setItem(
        "izone-reviewed",
        [
          detail.submissionId,
          ...previous.filter((id) => id !== detail.submissionId),
        ]
          .slice(0, 100)
          .join(",")
      )
    } catch {
      /* Storage may be disabled. */
    }
  }, [detail.submissionId, detail.evaluation])
  const [activeTab, setActiveTab] = React.useState("answers")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] =
    React.useState<QuestionFilterValue>("ALL")
  const [openIds, setOpenIds] = React.useState<string[]>(() =>
    questions.slice(0, 2).map((q) => q.id)
  )

  const counts = React.useMemo(() => {
    let correct = 0
    let partial = 0
    let wrong = 0
    for (const q of questions) {
      const s = getSimpleAnswerStatus(q)
      if (s.key === "CORRECT") correct += 1
      else if (s.key === "PARTIAL") partial += 1
      else wrong += 1
    }
    return { all: questions.length, correct, partial, wrong }
  }, [questions])

  const filteredQuestions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return questions.filter((q) => {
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
      const haystack = [
        q.questionNumber,
        q.feedback,
        q.strengths,
        q.missingConcepts,
        q.examinerExpectation,
        q.correctAnswer,
        q.handwritingFeedback,
        q.improvementAdvice,
        q.adminNotes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [questions, searchQuery, statusFilter])

  const focusQuestions = React.useMemo(
    () =>
      questions
        .filter((q) => q.marksAwarded < q.maxMarks)
        .sort(
          (a, b) => b.maxMarks - b.marksAwarded - (a.maxMarks - a.marksAwarded)
        ),
    [questions]
  )

  const handwritingQuestions = React.useMemo(
    () =>
      [...questions].sort((a, b) => Number(a.isLegible) - Number(b.isLegible)),
    [questions]
  )

  const unclearCount = React.useMemo(
    () => questions.filter((q) => !q.isLegible).length,
    [questions]
  )

  const needsHandwritingWork =
    Boolean(evaluation?.legibilityWarning) || unclearCount > 0

  const showHandwriting =
    needsHandwritingWork ||
    !!evaluation?.handwritingFeedback?.trim() ||
    questions.some((q) => q.handwritingFeedback?.trim())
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
    setActiveTab("answers")
  }

  function jumpToQuestion(questionId: string) {
    setStatusFilter("ALL")
    setSearchQuery("")
    setActiveTab("answers")
    setOpenIds((prev) =>
      prev.includes(questionId) ? prev : [...prev, questionId]
    )
    setTimeout(() => {
      const el = document.getElementById(`eval-q-${questionId}`)
      el?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "nearest",
      })
    }, 60)
  }

  const modelAnswerUrl = detail.modelAnswerUrl || null
  const modelAnswerDownloadUrl = modelAnswerUrl
    ? `${modelAnswerUrl}${modelAnswerUrl.includes("?") ? "&" : "?"}download=1`
    : null

  return (
    <div className="w-full space-y-3">
      {/* 1. Single Compact Executive Header Bar (Zero Vertical Waste) */}
      <div className="flex flex-col gap-3 rounded-md border border-border bg-card px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            render={<Link href="/student/evaluations" />}
            variant="outline"
            size="sm"
            aria-label="Back to results"
            className="h-9 w-9 shrink-0 p-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight wrap-anywhere text-foreground sm:text-lg lg:text-xl">
                {detail.testTitle}
              </h1>
              <EvaluationStatusBadge status={detail.status} />
              <Badge
                variant="outline"
                className="rounded-sm text-[11px] font-semibold"
              >
                Attempt #{detail.attemptNumber}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {submissionFileUrl && (
            <Button
              render={
                <a href={submissionFileUrl} target="_blank" rel="noreferrer" />
              }
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-xs font-semibold"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              My answer sheet
            </Button>
          )}

          {modelAnswerUrl && (
            <>
              <Button
                render={
                  <a href={modelAnswerUrl} target="_blank" rel="noreferrer" />
                }
                size="sm"
                className="h-9 gap-1.5 bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Model answer sheet
              </Button>
              {modelAnswerDownloadUrl && (
                <Button
                  render={
                    <a
                      href={modelAnswerDownloadUrl}
                      download
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 border-emerald-200 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download Key
                </Button>
              )}
            </>
          )}

          <Button
            render={
              <Link
                href={`/student/tests/${detail.testSeriesId}?attempt=${detail.attemptNumber}`}
              />
            }
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 text-xs font-semibold"
          >
            Open test
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* 2. Full-Width 12-Column Bento KPI Strip */}
      <EvaluationScoreSummary
        detail={detail}
        counts={counts}
        activeFilter={statusFilter}
        onSelectFilter={handleSelectFilter}
      />

      {evaluation && (
        <div className="rounded-md border border-border bg-card">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-3 sm:px-4">
              <TabsList
                variant="line"
                className="w-full justify-start overflow-x-auto border-0 bg-transparent sm:w-auto"
              >
                <TabsTrigger
                  value="answers"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                  Answers
                  <span className="ml-1 rounded-sm bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary tabular-nums">
                    {questions.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="summary"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Summary
                </TabsTrigger>
                {showHandwriting && (
                  <TabsTrigger
                    value="handwriting"
                    className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                  >
                    <PenLine className="h-4 w-4" aria-hidden="true" />
                    Handwriting
                    {needsHandwritingWork && (
                      <span className="ml-1 rounded-sm bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Tips
                      </span>
                    )}
                  </TabsTrigger>
                )}
                <TabsTrigger
                  value="improve"
                  className="gap-1.5 px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  Improve
                  {focusQuestions.length > 0 && (
                    <span className="ml-1 rounded-sm bg-muted px-1.5 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
                      {focusQuestions.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              {activeTab === "answers" && questions.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={toggleExpandAll}
                  className="hidden h-8 gap-1.5 text-xs font-semibold sm:inline-flex"
                >
                  {allExpanded ? (
                    <>
                      <ChevronsDownUp
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Collapse all
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Expand all
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* TAB 1: ANSWERS CHECKED — 12-Col Split Master-Detail Workstation */}
            <TabsContent value="answers" className="m-0 p-3.5 sm:p-4">
              <div className="grid items-start gap-4 lg:grid-cols-12">
                {/* Left 8 Cols: Dense Filter Toolbar + Collapsible Question Dropdowns */}
                <div className="min-w-0 space-y-3 lg:col-span-8">
                  {questions.length > 0 && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <div className="relative min-w-0 flex-1">
                        <Search
                          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search answers"
                          aria-label="Search checked answers"
                          className="h-9 pl-8 text-xs sm:text-sm"
                        />
                      </div>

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
                          {questions.map((q) => (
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
                  )}

                  {filteredQuestions.length > 0 ? (
                    <Accordion
                      multiple
                      value={openIds}
                      onValueChange={(values) => setOpenIds(values as string[])}
                      className="gap-2"
                    >
                      {filteredQuestions.map((question) => (
                        <EvaluationQuestionCard
                          key={question.id}
                          question={question}
                        />
                      ))}
                    </Accordion>
                  ) : (
                    <EmptyQuestions filtered={questions.length > 0} />
                  )}
                </div>

                {/* Right 4 Cols: Sticky Question Matrix Navigator + Overall Feedback Rail */}
                <aside className="space-y-3 lg:sticky lg:top-20 lg:col-span-4">
                  {questions.length > 0 && (
                    <div className="rounded-md border border-border bg-background p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                          <Grid2x2
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                          Question navigator
                        </p>
                        <span className="text-[11px] text-muted-foreground">
                          Click to open
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-5">
                        {questions.map((q) => {
                          const s = getSimpleAnswerStatus(q)
                          const isOpen = openIds.includes(q.id)
                          const tileTone =
                            s.key === "CORRECT"
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                              : s.key === "PARTIAL"
                                ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                                : "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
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
                              <span className="text-[9px] font-semibold tabular-nums opacity-80">
                                {q.marksAwarded}/{q.maxMarks}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {evaluation && (
                    <div className="space-y-2.5 rounded-md border border-border bg-background p-3.5">
                      <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        Overall feedback
                      </p>
                      <p className="text-xs leading-relaxed text-foreground sm:text-sm">
                        {evaluation.generalFeedback}
                      </p>

                      {evaluation.adminNotes?.trim() && (
                        <div className="rounded-sm border border-blue-200 bg-blue-50/70 p-2.5 text-xs leading-relaxed text-foreground">
                          <p className="flex items-center gap-1 font-bold text-primary">
                            <MessageSquareQuote
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Teacher&apos;s note
                          </p>
                          <p className="mt-1 whitespace-pre-line">
                            {evaluation.adminNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </aside>
              </div>
            </TabsContent>

            {/* TAB 2: SUMMARY — Full-Width 12-Col Analytical Overview */}
            <TabsContent value="summary" className="m-0 p-3.5 sm:p-4">
              {evaluation ? (
                <EvaluationSummaryPanel
                  detail={detail}
                  onJumpToQuestion={jumpToQuestion}
                />
              ) : (
                <EmptyQuestions />
              )}
            </TabsContent>

            {/* TAB 3: HANDWRITING — Full-Width 12-Col Split (Summary + 2-Col Notes Grid) */}
            <TabsContent value="handwriting" className="m-0 p-3.5 sm:p-4">
              {evaluation ? (
                <div className="grid items-start gap-4 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-5">
                    <div className="space-y-3 rounded-md border border-border bg-background p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <PenLine
                            className="h-4 w-4 text-primary"
                            aria-hidden="true"
                          />
                          <h2 className="text-sm font-bold text-foreground">
                            Overall handwriting &amp; presentation
                          </h2>
                        </div>
                        <Badge
                          variant="outline"
                          className={
                            needsHandwritingWork
                              ? "border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800"
                              : "border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-700"
                          }
                        >
                          {needsHandwritingWork
                            ? "Needs handwriting improvement"
                            : "Clear handwriting"}
                        </Badge>
                      </div>

                      <p className="text-sm leading-6 text-foreground">
                        {evaluation.handwritingFeedback?.trim() ||
                          (needsHandwritingWork
                            ? "Parts of your answer sheet were hard to read. Improving handwriting clarity and spacing will help ensure every step you write earns full marks."
                            : "Your handwriting was clear and readable across the sheet. Keep using neat spacing, clear margins, and underlined final answers.")}
                      </p>
                    </div>

                    <div className="rounded-md border border-amber-200 bg-amber-50/70 p-4 text-amber-950">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase">
                        <AlertTriangle
                          className="h-3.5 w-3.5 shrink-0 text-amber-600"
                          aria-hidden="true"
                        />
                        Handwriting &amp; presentation checklist
                      </p>
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-5">
                        <li>
                          Leave clean space between words, lines, and separate
                          formula steps.
                        </li>
                        <li>
                          Use a dark blue or black pen so scanned pages stay
                          high contrast.
                        </li>
                        <li>
                          Strike out mistakes with one neat horizontal line
                          instead of overwriting letters.
                        </li>
                        <li>
                          Write question numbers inside the left margin and box
                          or underline final answers.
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
                                : "border-amber-300 bg-amber-50/70"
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
                                    ? "border-emerald-200 bg-emerald-50 px-1.5 py-0 text-[10px] font-semibold text-emerald-700"
                                    : "border-amber-200 bg-amber-100 px-1.5 py-0 text-[10px] font-semibold text-amber-900"
                                }
                              >
                                {q.isLegible ? (
                                  <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="h-3 w-3" /> Clear
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1">
                                    <AlertTriangle className="h-3 w-3" /> Hard
                                    to read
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
              ) : (
                <EmptyQuestions />
              )}
            </TabsContent>

            {/* TAB 4: HOW TO IMPROVE — Full-Width 2-Column Priority Cards */}
            <TabsContent value="improve" className="m-0 p-3.5 sm:p-4">
              {focusQuestions.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">
                      Ranked by the questions where you lost the most marks —
                      fix these first on your next attempt.
                    </p>
                    <Badge
                      variant="secondary"
                      className="text-xs font-semibold"
                    >
                      {focusQuestions.length} priority questions
                    </Badge>
                  </div>

                  <div className="grid gap-3 lg:grid-cols-2">
                    {focusQuestions.map((question) => {
                      const lost = Number(
                        (question.maxMarks - question.marksAwarded).toFixed(2)
                      )
                      const rightAns =
                        question.correctAnswer?.trim() ||
                        question.examinerExpectation
                      return (
                        <div
                          key={question.id}
                          className="flex flex-col justify-between gap-2.5 rounded-md border border-border bg-background p-3.5"
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => jumpToQuestion(question.id)}
                                  className="inline-flex items-center rounded-sm bg-primary/10 px-2 py-0.5 font-mono text-xs font-extrabold text-primary hover:underline"
                                >
                                  {question.questionNumber}
                                </button>
                                <span className="text-xs font-bold text-foreground tabular-nums">
                                  {question.marksAwarded} / {question.maxMarks}{" "}
                                  marks
                                </span>
                                <Badge
                                  variant="outline"
                                  className="rounded-sm border-rose-200 bg-rose-50 px-1.5 py-0 text-[10px] font-bold text-rose-700"
                                >
                                  -{lost} marks
                                </Badge>
                              </div>
                              <ExpectedAnswerTooltip
                                questionNumber={question.questionNumber}
                                expectedAnswer={rightAns}
                                missingPoints={question.missingConcepts}
                                compact
                              />
                            </div>

                            <p className="text-xs leading-relaxed text-foreground sm:text-sm">
                              {question.improvementAdvice}
                            </p>
                          </div>

                          <div className="rounded-sm border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-2 text-xs leading-relaxed text-foreground">
                            <span className="font-bold text-emerald-800">
                              Right answer:{" "}
                            </span>
                            {rightAns}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-8 text-center text-sm font-medium text-emerald-800">
                  {questions.length > 0
                    ? "Great job! You scored full marks on every checked question."
                    : "Improvement tips will appear here once your sheet is checked."}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  )
}

function EmptyQuestions({ filtered = false }: { filtered?: boolean }) {
  return (
    <div className="rounded-md border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
      {filtered
        ? "No questions match your search or filter."
        : "Question-by-question feedback is not ready yet."}
    </div>
  )
}
