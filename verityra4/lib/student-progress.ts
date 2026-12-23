import type { FlattenedSubjectTestRow } from "./student-test-display"
import type { StudentEvaluationRow } from "@/components/student/evaluations/types"
type Test = Pick<
  FlattenedSubjectTestRow,
  | "testTitle"
  | "testId"
  | "testSeriesId"
  | "latestStatus"
  | "attemptsUsed"
  | "maxAttempts"
  | "isPendingCatalogContainer"
  | "submissionsBlockedReason"
>
export function testAvailability(t: Test) {
  if (t.isPendingCatalogContainer) return "Coming soon"
  if (t.submissionsBlockedReason) return "Unavailable"
  if (
    ["PENDING", "PROCESSING", "REVIEW_REQUIRED"].includes(t.latestStatus || "")
  )
    return "In review"
  if (t.attemptsUsed >= t.maxAttempts)
    return t.latestStatus === "FAILED" ? "Needs attention" : "Completed"
  if (
    t.latestStatus &&
    !["NOT_STARTED", "COMPLETED", "FAILED"].includes(t.latestStatus)
  )
    return "Unavailable"
  return "Available"
}
export function testDestination(t: Test) {
  const state = testAvailability(t)
  const href = t.isPendingCatalogContainer
    ? "/tests/" + t.testSeriesId
    : "/student/tests/" + (t.testId || t.testSeriesId)
  const label =
    state === "Coming soon"
      ? "View details"
      : state === "Unavailable"
        ? "View reason"
        : state === "Completed"
          ? "Review results"
          : state === "In review"
            ? "Track submission"
            : state === "Needs attention"
              ? "View status"
              : t.attemptsUsed
                ? "Practise again"
                : "Open test"
  return {
    state,
    label,
    href:
      state === "Available" && t.attemptsUsed > 0
        ? href + "?task=submit"
        : href,
  }
}
type Result = Pick<
  StudentEvaluationRow,
  "submissionId" | "testTitle" | "status" | "percentage" | "evaluatedAt"
>
export function studentProgress(
  tests: Test[],
  rows: Result[],
  reviewed: string[] = []
) {
  const graded = rows.filter(
    (r) => r.status === "COMPLETED" && r.percentage !== null
  )
  const average = graded.length
    ? Math.round(
        graded.reduce((sum, row) => sum + Number(row.percentage), 0) /
          graded.length
      )
    : null
  const ready = graded.find((r) => !reviewed.includes(r.submissionId))
  const available = tests.filter((t) => testAvailability(t) === "Available")
  const test = available.find((t) => t.attemptsUsed === 0) || available[0]
  const pending = rows.find((r) =>
    ["PROCESSING", "PENDING", "REVIEW_REQUIRED"].includes(r.status)
  )
  const action = ready
    ? {
        title: ready.testTitle,
        detail: "Your result is ready",
        label: "Review result",
        href: "/student/evaluations/" + ready.submissionId,
      }
    : test
      ? {
          title: test.testTitle,
          detail:
            test.maxAttempts -
            test.attemptsUsed +
            " of " +
            test.maxAttempts +
            (test.maxAttempts === 1
              ? " attempt remaining"
              : " attempts remaining"),
          label: test.attemptsUsed ? "Practise again" : "Open test",
          href: testDestination(test).href,
        }
      : pending
        ? {
            title: pending.testTitle,
            detail: "Your paper is being checked",
            label: "Track submission",
            href: "/student/evaluations/" + pending.submissionId,
          }
        : {
            title: "Choose a practice test",
            detail: "Explore papers for your class or exam.",
            label: "Explore free tests",
            href: "/tests?pricing=FREE",
          }
  return { graded: graded.length, average, action }
}

export function scoreHistory(
  rows: Pick<
    StudentEvaluationRow,
    | "submissionId"
    | "status"
    | "testTitle"
    | "subject"
    | "evaluatedAt"
    | "percentage"
    | "submittedAt"
  >[],
  asOf: number,
  days: number
) {
  const cutoff = days ? asOf - days * 86400000 : 0
  const subjects = new Map<string, { total: number; count: number }>()
  const points = rows
    .flatMap((row) => {
      if (row.status !== "COMPLETED" || row.percentage === null) return []
      const time = Date.parse(row.evaluatedAt || row.submittedAt)
      if (!Number.isFinite(time) || time < cutoff || time > asOf) return []
      const subject = row.subject?.trim()
      if (subject) {
        const entry = subjects.get(subject) ?? { total: 0, count: 0 }
        entry.total += row.percentage
        entry.count++
        subjects.set(subject, entry)
      }
      return [
        {
          id: row.submissionId,
          time,
          score: row.percentage,
          title: row.testTitle,
        },
      ]
    })
    .sort((a, b) => a.time - b.time)
  return {
    points,
    bySubject: Array.from(subjects, ([name, { total, count }]) => ({
      name,
      count,
      average: Math.round(total / count),
    })).sort((a, b) => a.average - b.average || a.name.localeCompare(b.name)),
  }
}
