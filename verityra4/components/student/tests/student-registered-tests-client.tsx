"use client"

import * as React from "react"
import Link from "next/link"
import { BookOpen, Layers } from "lucide-react"
import { testAvailability, testDestination } from "@/lib/student-progress"
import { StudentMetrics } from "../shared/student-metrics"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DataTable,
  DataTableColumn,
  DataTableFilter,
} from "@/components/ui/data-table"
import { FormattedDate } from "@/components/ui/date-picker"
import { PageHeader } from "@/components/ui/page-header"
import { Progress } from "@/components/ui/progress"
import { formatStandard } from "@/lib/test-catalog-projection"
import type { FlattenedSubjectTestRow } from "@/lib/student-test-display"

export type RegisteredTestRow = FlattenedSubjectTestRow

function TestAction({ row }: { row: RegisteredTestRow }) {
  const { href, label, state } = testDestination(row)
  return (
    <Link
      href={href}
      data-slot="button"
      className={buttonVariants({
        size: "sm",
        variant: state === "Available" ? "default" : "outline",
      })}
      aria-label={label + " for " + row.testTitle}
    >
      {label}
    </Link>
  )
}
function TestRecord({
  row,
  grid = false,
}: {
  row: RegisteredTestRow
  grid?: boolean
}) {
  const { state } = testDestination(row)
  const left = Math.max(0, row.maxAttempts - row.attemptsUsed)
  const meta = [
    row.subject || row.seriesTitle,
    row.durationMinutes > 0 && row.durationMinutes + " min",
    row.maxMarks > 0 && row.maxMarks + " marks",
    state === "Available" &&
      left + (left === 1 ? " attempt left" : " attempts left"),
  ].filter(Boolean)
  return (
    <article
      className={grid ? "student-record student-tile" : "student-record"}
    >
      <div>
        <h3>{row.testTitle}</h3>
        <p>{meta.join(" \u00b7 ")}</p>
        {row.submissionsBlockedReason && <p>{row.submissionsBlockedReason}</p>}
      </div>
      <div className="student-outcome">
        {row.latestMarksAwarded !== null && (
          <strong>
            {row.latestMarksAwarded}/{row.maxMarks}
          </strong>
        )}
        <span>{state}</span>
      </div>
      <TestAction row={row} />
    </article>
  )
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
          const targetHref = testDestination(row).href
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
                <Badge
                  variant="outline"
                  className="text-xs font-normal text-muted-foreground"
                >
                  {row.enrollmentOrigin === "BUNDLE"
                    ? "Test series"
                    : "Individual"}
                </Badge>
              </div>

              <Link
                href={targetHref}
                className="block text-sm leading-snug font-bold text-foreground transition-colors hover:text-primary"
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
                    : `${row.durationMinutes} min`}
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
                <span className={remaining ? "text-chart-3" : "text-chart-4"}>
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
        sortAccessor: (row) => testAvailability(row),
        cell: (row) => (
          <Badge variant="outline" className="text-xs font-normal">
            {testAvailability(row)}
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
        cell: (row) => <TestAction row={row} />,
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

    const dynamicFilters: DataTableFilter<RegisteredTestRow>[] = [
      {
        id: "status",
        label: "Status",
        accessor: testAvailability,
        options: [...new Set(tests.map(testAvailability))].map((value) => ({
          label: value,
          value,
        })),
      },
    ]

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

  const ready = tests.filter((row) => !row.isPendingCatalogContainer)
  const available = ready.filter((r) => testAvailability(r) === "Available")
  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle={subtitle} className="flex-row">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/tests" />}
        >
          Explore tests
        </Button>
      </PageHeader>
      {tests.length > 0 && (
        <StudentMetrics
          items={[
            ["My tests", ready.length],
            [
              "Attempts left",
              available.reduce((n, r) => n + r.maxAttempts - r.attemptsUsed, 0),
            ],
            [
              "Evaluated",
              ready.filter((r) => r.latestMarksAwarded !== null).length,
            ],
          ]}
        />
      )}
      <DataTable
        quickFilter="status"
        renderListItem={(row) => <TestRecord row={row} />}
        compact
        data={tests}
        columns={columns}
        keyExtractor={(row) => row.id}
        searchPlaceholder="Search tests"
        filters={filters}
        defaultSortColumn="registeredAt"
        defaultSortDirection="desc"
        defaultPageSize={25}
        showSerialNumber={false}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyAction={
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/tests?pricing=FREE" />}
          >
            Explore free tests
          </Button>
        }
        renderCard={(row) => <TestRecord row={row} grid />}
      />
    </div>
  )
}
