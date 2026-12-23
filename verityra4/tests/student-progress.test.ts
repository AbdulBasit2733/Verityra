import { test } from "node:test"
import assert from "node:assert/strict"
import {
  studentProgress,
  scoreHistory,
  testDestination,
} from "../lib/student-progress"
test("empty students are directed to free tests", () =>
  assert.equal(studentProgress([], []).action.href, "/tests?pricing=FREE"))
test("results use all released attempts including zero marks", () => {
  const rows = Array.from({ length: 21 }, (_, i) => ({
    status: "COMPLETED",
    submissionId: String(i),
    percentage: i === 0 ? 0 : 84,
    testTitle: "Test",
    evaluatedAt: null,
  }))
  const result = studentProgress(
    [],
    rows.concat({ ...rows[0], status: "PROCESSING", percentage: 100 })
  )
  assert.equal(result.average, 80)
  assert.equal(result.graded, 21)
  assert.equal(result.action.href, "/student/evaluations/0")
})
test("ineligible papers cannot be recommended", () => {
  const t = {
    testTitle: "Maths",
    testId: "t",
    testSeriesId: "s",
    latestStatus: null,
    attemptsUsed: 0,
    maxAttempts: 1,
  }
  assert.equal(
    studentProgress(
      [
        { ...t, attemptsUsed: 1 },
        { ...t, submissionsBlockedReason: "Closed" },
      ],
      []
    ).action.href,
    "/tests?pricing=FREE"
  )
  assert.equal(studentProgress([t], []).action.href, "/student/tests/t")
})

test("score history uses released attempts in chronological order and groups by subject", () => {
  const now = Date.parse("2026-12-20T12:00:00Z")
  const row = {
    submissionId: "1",
    testTitle: "Motion",
    subject: "Physics",
    percentage: 80,
    status: "COMPLETED",
    submittedAt: "2026-12-20",
    evaluatedAt: null,
  }
  const rows = [
    row,
    { ...row, status: "REVIEW_REQUIRED", percentage: 100 },
    { ...row, submissionId: "2", percentage: 0, submittedAt: "2026-12-19" },
    { ...row, submissionId: "3", submittedAt: "2026-10-01", subject: "Maths" },
  ]
  const recent = scoreHistory(rows, now, 7)
  assert.deepEqual(
    recent.points.map((p) => p.score),
    [0, 80]
  )
  assert.deepEqual(recent.bySubject, [
    { name: "Physics", count: 2, average: 40 },
  ])
  assert.equal(scoreHistory(rows, now, 0).points.length, 3)
  assert.equal(scoreHistory([], now, 30).points.length, 0)
})

test("test actions and recommendations agree for restricted attempts", () => {
  const ready = {
    testId: "paper",
    testSeriesId: "course",
    testTitle: "Chemistry",
    attemptsUsed: 1,
    maxAttempts: 2,
    latestStatus: "COMPLETED",
  }
  assert.equal(testDestination(ready).label, "Practise again")
  for (const [changes, label] of [
    [{ latestStatus: "PROCESSING" }, "Track submission"],
    [{ latestStatus: "REVIEW_REQUIRED" }, "Track submission"],
    [{ attemptsUsed: 2 }, "Review results"],
    [{ isPendingCatalogContainer: true }, "View details"],
    [{ submissionsBlockedReason: "Closed" }, "View reason"],
  ] as const) {
    const row = { ...ready, ...changes }
    assert.equal(testDestination(row).label, label)
    assert.equal(studentProgress([row], []).action.href, "/tests?pricing=FREE")
  }
})
