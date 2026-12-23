"use client"

import * as React from "react"
import Link from "next/link"
import { Clock3, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { FormattedDate } from "@/components/ui/date-picker"
import { StudentMetrics } from "../shared/student-metrics"
import { PageHeader } from "@/components/ui/page-header"
import { EvaluationStatusBadge } from "./evaluation-status-badge"
import type { StudentEvaluationRow } from "./types"

function groupStatus(r: StudentEvaluationRow) {
  return r.status === "COMPLETED"
    ? "Evaluated"
    : r.status === "FAILED"
      ? "Needs attention"
      : "In review"
}
function ResultRow({ row: r }: { row: StudentEvaluationRow }) {
  const released = r.status === "COMPLETED" && r.score !== null
  return (
    <article className="student-record">
      <div>
        <h3>{r.testTitle}</h3>
        <p>
          {r.subject && r.subject + " / "}Attempt {r.attemptNumber} &middot;{" "}
          <FormattedDate date={r.submittedAt} />
        </p>
      </div>
      <div className="student-outcome">
        {released ? (
          <>
            <strong>
              {r.percentage !== null
                ? Number(r.percentage.toFixed(1)) + "%"
                : "Evaluated"}
            </strong>
            <span>
              {r.score}
              {r.maxMarks !== null ? " / " + r.maxMarks : ""} marks
            </span>
          </>
        ) : (
          <EvaluationStatusBadge status={r.status} />
        )}
      </div>
      <Link
        href={"/student/evaluations/" + r.submissionId}
        data-slot="button"
        className={buttonVariants({ size: "sm", variant: "outline" })}
      >
        {released ? "Review" : "View status"}
      </Link>
    </article>
  )
}
export function StudentEvaluationsClient({
  evaluations,
}: {
  evaluations: StudentEvaluationRow[]
}) {
  const completed = evaluations.filter(
    (item) => item.status === "COMPLETED" && item.percentage !== null
  )
  const average = completed.length
    ? completed.reduce((sum, item) => sum + (item.percentage || 0), 0) /
      completed.length
    : 0
  const best = completed.reduce(
    (max, item) => Math.max(max, item.percentage || 0),
    0
  )

  const columns = React.useMemo<DataTableColumn<StudentEvaluationRow>[]>(
    () => [
      {
        id: "test",
        searchAccessor: (row) =>
          [row.testTitle, row.subject, row.seriesTitle].join(" "),
        header: "Subject test",
        sortable: true,
        sortAccessor: (row) => row.testTitle,
        cell: (row) => (
          <div className="min-w-0 space-y-1 whitespace-normal">
            {row.subject && (
              <Badge variant="secondary" className="text-xs font-medium">
                {row.subject}
              </Badge>
            )}
            <Link
              href={`/student/evaluations/${row.submissionId}`}
              className="block max-w-sm truncate text-sm leading-snug font-bold text-foreground transition-colors hover:text-primary"
            >
              {row.testTitle}
            </Link>
            <p className="text-xs text-muted-foreground tabular-nums">
              Attempt #{row.attemptNumber}
            </p>
          </div>
        ),
      },
      {
        id: "score",
        header: "Marks",
        sortable: true,
        sortAccessor: (row) => row.percentage ?? -1,
        cell: (row) =>
          row.status === "COMPLETED" && row.score !== null ? (
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-primary tabular-nums">
                {row.score} / {row.maxMarks}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {row.percentage?.toFixed(1)}%
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-muted-foreground tabular-nums">
                —{row.maxMarks ? ` / ${row.maxMarks}` : ""}
              </p>
              <p className="text-xs text-muted-foreground">
                <EvaluationStatusBadge status={row.status} />
              </p>
            </div>
          ),
      },
      {
        id: "status",
        header: "Status",
        sortable: true,
        sortAccessor: (row) => row.status,
        cell: (row) => <EvaluationStatusBadge status={row.status} />,
      },
      {
        id: "submitted",
        header: "Submitted",
        sortable: true,
        sortAccessor: (row) => new Date(row.submittedAt),
        cell: (row) => <FormattedDate date={row.submittedAt} />,
      },
      {
        id: "action",
        header: "Action",
        className: "text-right",
        headerClassName: "text-right",
        cell: (row) => (
          <Button
            render={<Link href={`/student/evaluations/${row.submissionId}`} />}
            variant="outline"
            className="h-10 gap-2"
          >
            Open
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Results" className="flex-row" />
      {evaluations.length > 0 && (
        <StudentMetrics
          items={[
            ["Submitted", evaluations.length],
            [
              "Average",
              completed.length ? Number(average.toFixed(1)) + "%" : "\u2014",
            ],
            [
              "Best score",
              completed.length ? Number(best.toFixed(1)) + "%" : "\u2014",
            ],
          ]}
        />
      )}
      {evaluations.length ? (
        <DataTable
          quickFilter="group"
          renderListItem={(row) => <ResultRow row={row} />}
          compact
          data={evaluations}
          columns={columns}
          keyExtractor={(r) => r.submissionId}
          searchPlaceholder="Search results"
          defaultSortColumn="submitted"
          defaultSortDirection="desc"
          defaultPageSize={25}
          dateAccessor={(r) => r.submittedAt}
          dateFilterLabel="Submitted"
          showSerialNumber={false}
          filters={[
            {
              id: "group",
              label: "Result status",
              accessor: groupStatus,
              options: [...new Set(evaluations.map(groupStatus))].map(
                (value) => ({ value, label: value })
              ),
            },
            {
              id: "status",
              label: "Status",
              accessor: (r) => r.status,
              options: [...new Set(evaluations.map((r) => r.status))].map(
                (value) => ({
                  value,
                  label: value.replaceAll("_", " ").toLowerCase(),
                })
              ),
            },
            {
              id: "subject",
              label: "Subject",
              accessor: (r) => r.subject || r.testTitle,
              options: [
                ...new Set(evaluations.map((r) => r.subject || r.testTitle)),
              ].map((value) => ({ label: value, value })),
            },
          ]}
        />
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-md bg-secondary text-primary">
              <Clock3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="text-lg font-bold text-foreground">
              No submissions yet
            </p>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Submit your first paper to see your results here.
            </p>
            <Button
              render={<Link href="/student/tests" />}
              className="mt-2 h-11"
            >
              View my tests
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
