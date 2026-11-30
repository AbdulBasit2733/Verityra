"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  Layers,
  Play,
  Target,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconActionButton } from "@/components/ui/icon-action-button"
import {
  DataTable,
  DataTableColumn,
  DataTableFilter,
} from "@/components/ui/data-table"
import { FormattedDate } from "@/components/ui/date-picker"
import { PageHeader } from "@/components/ui/page-header"
import { Progress } from "@/components/ui/progress"
import { KpiStatCard } from "@/components/ui/kpi-stat-card"
import { formatStandard } from "@/lib/test-catalog-projection"
import type { FlattenedSubjectTestRow } from "@/lib/student-test-display"

export type RegisteredTestRow = FlattenedSubjectTestRow

function formatStudentTestStatus(row: RegisteredTestRow): string {
  if (row.isPendingCatalogContainer) return "Tests coming soon"
  const status = row.latestStatus
  if (!status || status === "NOT_STARTED") return "Not submitted yet"
  if (status === "PENDING") return "Queued"
  if (status === "PROCESSING") return "Evaluating"
  if (status === "COMPLETED") return "Evaluated"
  if (status === "REVIEW_REQUIRED") return "Under review"
  if (status === "FAILED") return "Needs retry"
  return status
}

function resolveRowHref(row: RegisteredTestRow): string {
  if (row.isPendingCatalogContainer) {
    return `/tests/${row.testSeriesId}`
  }
  return `/student/tests/${row.testId || row.testSeriesId}`
}

export function StudentRegisteredTestsClient({
  tests,
  title = "My Subject Tests",
  subtitle = "Download your question paper, submit your answer sheet (max 10 MB), and view your latest evaluated marks.",
  emptyTitle = "No subject tests yet",
  emptyDescription = "Explore the catalog to enroll in a subject test.",
}: {
  tests: RegisteredTestRow[]
  title?: string
  subtitle?: string
  emptyTitle?: string
  emptyDescription?: string
}) {
  const columns: DataTableColumn<RegisteredTestRow>[] = React.useMemo(
    () => [
      {
        id: "test",
        header: "Subject test",
        sortable: true,
        sortAccessor: (row) => row.testTitle,
        searchAccessor: (row) =>
          `${row.testTitle} ${row.seriesTitle || ""} ${row.subject || ""} ${row.standard || ""}`,
        cell: (row) => {
          const targetHref = resolveRowHref(row)
          const formattedStd = formatStandard(row.standard)
          return (
            <div className="space-y-1.5 whitespace-normal">
              <div className="flex flex-wrap items-center gap-1.5">
                {row.subject && (
                  <Badge variant="secondary" className="text-xs font-medium">
                    {row.subject}
                  </Badge>
                )}
                {formattedStd && (
                  <Badge variant="outline" className="text-xs font-normal">
                    {formattedStd}
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                  {row.enrollmentOrigin === "BUNDLE"
                    ? "Test series"
                    : "Individual"}
                </Badge>
              </div>

              <Link
                href={targetHref}
                className="block text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary"
              >
                {row.testTitle}
              </Link>

              {row.seriesTitle && (
                <p className="text-xs font-medium text-muted-foreground">
                  Series: {row.seriesTitle}
                </p>
              )}

              <p className="text-xs text-muted-foreground">
                {row.isPendingCatalogContainer
                  ? "Subject papers will appear automatically once published"
                  : row.submissionsBlockedReason
                    ? row.submissionsBlockedReason
                    : `${row.durationMinutes} min, upload PDF or image (max 10 MB)`}
              </p>
            </div>
          )
        },
      },
      {
        id: "marks",
        header: "Marks",
        sortable: true,
        sortAccessor: (row) => row.latestPercentage ?? -1,
        cell: (row) =>
          row.isPendingCatalogContainer ? (
            <span className="text-xs text-muted-foreground">Upcoming</span>
          ) : row.latestMarksAwarded !== null ? (
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-primary tabular-nums">
                {row.latestMarksAwarded} / {row.maxMarks}
              </p>
              {row.latestPercentage !== null && (
                <p className="text-xs text-muted-foreground tabular-nums">
                  {row.latestPercentage.toFixed(1)}%
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-muted-foreground tabular-nums">
                — / {row.maxMarks}
              </p>
              <p className="text-xs text-muted-foreground">Not evaluated yet</p>
            </div>
          ),
      },
      {
        id: "attempts",
        header: "Attempts",
        sortable: true,
        sortAccessor: (row) => row.attemptsUsed,
        cell: (row) => {
          if (row.isPendingCatalogContainer) {
            return (
              <span className="text-xs text-muted-foreground tabular-nums">
                {row.maxAttempts} per subject
              </span>
            )
          }
          const remaining = Math.max(0, row.maxAttempts - row.attemptsUsed)
          return (
            <div className="w-36 space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold">
                  {row.attemptsUsed} / {row.maxAttempts}
                </span>
                <span
                  className={remaining ? "text-chart-3" : "text-score-accent"}
                >
                  {remaining} left
                </span>
              </div>
              <Progress
                value={row.attemptsUsed}
                max={row.maxAttempts}
                indicatorClassName={
                  remaining ? "bg-primary" : "bg-score-accent"
                }
              />
            </div>
          )
        },
      },
      {
        id: "status",
        header: "Status",
        sortable: true,
        sortAccessor: (row) => formatStudentTestStatus(row),
        cell: (row) => (
          <Badge variant="outline" className="text-xs font-normal">
            {formatStudentTestStatus(row)}
          </Badge>
        ),
      },
      {
        id: "registeredAt",
        header: "Enrolled",
        sortable: true,
        sortAccessor: (row) => new Date(row.registeredAt).getTime(),
        cell: (row) => <FormattedDate date={row.registeredAt} />,
      },
      {
        id: "action",
        header: "Action",
        className: "text-right",
        headerClassName: "text-right",
        cell: (row) => {
          const canAttempt =
            !row.isPendingCatalogContainer &&
            !row.submissionsBlockedReason &&
            row.attemptsUsed < row.maxAttempts
          const targetUrl = resolveRowHref(row)
          const label = row.isPendingCatalogContainer
            ? "View test series"
            : canAttempt
              ? row.submissionCount
                ? "Submit next answer sheet attempt"
                : "Submit answer sheet"
              : "View evaluated attempts and workspace"

          return (
            <IconActionButton
              label={label}
              render={<Link href={targetUrl} />}
              nativeButton={false}
              variant={canAttempt ? "default" : "outline"}
              className={
                canAttempt
                  ? "bg-primary text-primary-foreground hover:bg-hover-accent"
                  : ""
              }
            >
              {canAttempt ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </IconActionButton>
          )
        },
      },
    ],
    []
  )

  const filters: DataTableFilter<RegisteredTestRow>[] = React.useMemo(() => {
    const seriesCounts = new Map<string, number>()
    let standaloneCount = 0
    const subjectCounts = new Map<string, number>()

    for (const row of tests) {
      if (row.seriesTitle) {
        seriesCounts.set(
          row.seriesTitle,
          (seriesCounts.get(row.seriesTitle) || 0) + 1
        )
      } else {
        standaloneCount += 1
      }
      if (row.subject) {
        subjectCounts.set(
          row.subject,
          (subjectCounts.get(row.subject) || 0) + 1
        )
      }
    }

    const dynamicFilters: DataTableFilter<RegisteredTestRow>[] = []

    if (seriesCounts.size > 0) {
      const seriesOptions = Array.from(seriesCounts.entries()).map(
        ([name, count]) => ({
          label: name,
          value: name,
          count,
        })
      )
      if (standaloneCount > 0) {
        seriesOptions.push({
          label: "Standalone subject tests",
          value: "__STANDALONE__",
          count: standaloneCount,
        })
      }
      dynamicFilters.push({
        id: "series",
        label: "Test series",
        icon: Layers,
        searchable: seriesOptions.length > 4,
        allLabel: "All series",
        accessor: (row) => row.seriesTitle || "__STANDALONE__",
        options: seriesOptions,
      })
    }

    if (subjectCounts.size > 1) {
      dynamicFilters.push({
        id: "subject",
        label: "Subject",
        icon: BookOpen,
        searchable: subjectCounts.size > 5,
        allLabel: "All subjects",
        accessor: (row) => row.subject || "General",
        options: Array.from(subjectCounts.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([sub, count]) => ({
            label: sub,
            value: sub,
            count,
          })),
      })
    }

    dynamicFilters.push(
      {
        id: "origin",
        label: "Enrollment",
        accessor: (row) => row.enrollmentOrigin,
        options: [
          { label: "From test series", value: "BUNDLE" },
          { label: "Individual test", value: "SINGLE_TEST" },
        ],
      },
      {
        id: "marksState",
        label: "Marks",
        accessor: (row) =>
          row.latestMarksAwarded !== null ? "EVALUATED" : "PENDING",
        options: [
          { label: "Evaluated marks available", value: "EVALUATED" },
          { label: "Not evaluated yet", value: "PENDING" },
        ],
      },
      {
        id: "quota",
        label: "Attempts",
        accessor: (row) =>
          row.isPendingCatalogContainer
            ? "UPCOMING"
            : row.attemptsUsed >= row.maxAttempts
              ? "EXHAUSTED"
              : "AVAILABLE",
        options: [
          { label: "Attempts available", value: "AVAILABLE" },
          { label: "All attempts used", value: "EXHAUSTED" },
        ],
      }
    )

    return dynamicFilters
  }, [tests])

  const { attemptsRemaining, activeTests, evaluatedTests, readySubjectRows } =
    React.useMemo(() => {
      const ready = tests.filter((row) => !row.isPendingCatalogContainer)
      return {
        readySubjectRows: ready.length,
        attemptsRemaining: ready.reduce(
          (total, row) =>
            total + Math.max(0, row.maxAttempts - row.attemptsUsed),
          0
        ),
        activeTests: ready.filter(
          (row) =>
            !row.submissionsBlockedReason && row.attemptsUsed < row.maxAttempts
        ).length,
        evaluatedTests: ready.filter((row) => row.latestMarksAwarded !== null)
          .length,
      }
    }, [tests])

  return (
    <div className="space-y-6">
      <PageHeader icon={BookOpen} title={title} subtitle={subtitle}>
        <Link href="/tests">
          <Button variant="outline" className="gap-2">
            <BookOpen className="h-4 w-4" />
            Explore catalog
          </Button>
        </Link>
      </PageHeader>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiStatCard
          label="Subject tests"
          value={readySubjectRows || tests.length}
          subtext="Unlocked across your enrollments"
          icon={BookOpen}
          variant="blue"
        />
        <KpiStatCard
          label="Attempts remaining"
          value={attemptsRemaining}
          subtext={`${activeTests} subject tests open for submission`}
          icon={Layers}
          variant="amber"
        />
        <KpiStatCard
          label="Evaluated tests"
          value={evaluatedTests}
          subtext="Latest marks ready to view"
          icon={Target}
          variant="emerald"
        />
      </div>
      <DataTable
        data={tests}
        columns={columns}
        keyExtractor={(row) => row.id}
        searchPlaceholder="Search subject, test title, or test series..."
        filters={filters}
        defaultSortColumn="registeredAt"
        defaultSortDirection="desc"
        defaultPageSize={12}
        showSerialNumber
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyAction={
          <Link href="/tests">
            <Button size="sm">Browse catalog</Button>
          </Link>
        }
        renderCard={(row) => {
          const canAttempt =
            !row.isPendingCatalogContainer &&
            !row.submissionsBlockedReason &&
            row.attemptsUsed < row.maxAttempts
          const formattedStd = formatStandard(row.standard)
          return (
            <div className="flex flex-col justify-between space-y-3.5 rounded-md border border-border bg-background p-4 shadow-none">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.subject && (
                        <Badge variant="secondary" className="text-xs font-medium">
                          {row.subject}
                        </Badge>
                      )}
                      {formattedStd && (
                        <Badge variant="outline" className="text-xs font-normal">
                          {formattedStd}
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className="text-xs font-normal text-muted-foreground"
                      >
                        {row.enrollmentOrigin === "BUNDLE"
                          ? "Test series"
                          : "Individual"}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold leading-snug text-foreground">
                      {row.testTitle}
                    </p>
                    {row.seriesTitle && (
                      <p className="text-xs text-muted-foreground">
                        Series: {row.seriesTitle}
                      </p>
                    )}
                  </div>
                  <Badge variant="outline" className="shrink-0 text-xs font-normal">
                    {formatStudentTestStatus(row)}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {row.durationMinutes} min
                  </span>
                  {row.isPendingCatalogContainer ? (
                    <span className="text-muted-foreground">
                      Papers publishing soon
                    </span>
                  ) : row.latestMarksAwarded !== null ? (
                    <span className="text-sm font-bold text-primary tabular-nums">
                      {row.latestMarksAwarded} / {row.maxMarks}
                      {row.latestPercentage !== null
                        ? ` (${row.latestPercentage.toFixed(1)}%)`
                        : ""}
                    </span>
                  ) : (
                    <span className="text-muted-foreground tabular-nums">
                      — / {row.maxMarks} marks
                    </span>
                  )}
                </div>

                {!row.isPendingCatalogContainer && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span>
                        {row.attemptsUsed} / {row.maxAttempts} attempts used
                      </span>
                      <span>
                        {Math.max(0, row.maxAttempts - row.attemptsUsed)} left
                      </span>
                    </div>
                    <Progress value={row.attemptsUsed} max={row.maxAttempts} />
                  </div>
                )}
              </div>

              <Link href={resolveRowHref(row)} className="block">
                <Button
                  variant={canAttempt ? "default" : "outline"}
                  className="w-full gap-2"
                >
                  {row.isPendingCatalogContainer
                    ? "View series details"
                    : canAttempt
                      ? row.submissionCount
                        ? "Submit next attempt"
                        : "Submit answer sheet"
                      : "View results"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )
        }}
      />
    </div>
  )
}
