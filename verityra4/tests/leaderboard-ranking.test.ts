import assert from "node:assert/strict"
import {
  buildLeaderboardBoards,
  type RawEvaluationRecord,
} from "../lib/leaderboard-ranking"
import { TestSuite, type TestResult } from "./test-utils"

function makeRecord(overrides: {
  userId: string
  studentName: string
  testSeriesId?: string
  testSeriesTitle?: string
  testId: string
  testTitle: string
  subject: string
  score: number
  maxMarks?: number
  submittedAt: string
  seriesTests?: { id: string; maxMarks: number }[]
}): RawEvaluationRecord {
  const maxMarks = overrides.maxMarks ?? 80
  return {
    totalMarksAwarded: overrides.score,
    maxMarks,
    percentage: (overrides.score / maxMarks) * 100,
    submission: {
      userId: overrides.userId,
      testSeriesId: overrides.testSeriesId ?? "series-1",
      testId: overrides.testId,
      submittedAt: new Date(overrides.submittedAt),
      user: { name: overrides.studentName },
      test: {
        id: overrides.testId,
        title: overrides.testTitle,
        subject: overrides.subject,
        maxMarks,
      },
      testSeries: {
        id: overrides.testSeriesId ?? "series-1",
        title: overrides.testSeriesTitle ?? "CBSE Class 10 Board Test Series",
        standard: "10th",
        maxMarks: 160,
        tests: overrides.seriesTests ?? [
          { id: "t-math", maxMarks: 80 },
          { id: "t-sci", maxMarks: 80 },
        ],
      },
    },
  }
}

export function runLeaderboardRankingTests(): TestResult {
  const suite = new TestSuite("Leaderboard Ranking & Aggregation")

  suite.test(
    "Test Series mode divides sum of best subject marks by total subject test marks",
    () => {
      const records: RawEvaluationRecord[] = [
        makeRecord({
          userId: "u1",
          studentName: "Aarav",
          testId: "t-math",
          testTitle: "Mathematics Full Syllabus Mock",
          subject: "Mathematics",
          score: 60,
          submittedAt: "2026-03-01T10:00:00Z",
        }),
        makeRecord({
          userId: "u1",
          studentName: "Aarav",
          testId: "t-math",
          testTitle: "Mathematics Full Syllabus Mock",
          subject: "Mathematics",
          score: 72,
          submittedAt: "2026-03-02T10:00:00Z",
        }),
        makeRecord({
          userId: "u1",
          studentName: "Aarav",
          testId: "t-sci",
          testTitle: "Science Full Syllabus Mock",
          subject: "Science",
          score: 68,
          submittedAt: "2026-03-03T10:00:00Z",
        }),
        makeRecord({
          userId: "u2",
          studentName: "Priya",
          testId: "t-math",
          testTitle: "Mathematics Full Syllabus Mock",
          subject: "Mathematics",
          score: 76,
          submittedAt: "2026-03-01T09:00:00Z",
        }),
      ]

      const { testSeriesRankings, subjectTestRankings } =
        buildLeaderboardBoards(records)

      assert.equal(testSeriesRankings.length, 2)
      assert.equal(testSeriesRankings[0].studentName, "Aarav")
      assert.equal(testSeriesRankings[0].title, "CBSE Class 10 Board Test Series")
      assert.equal(testSeriesRankings[0].score, 140)
      assert.equal(testSeriesRankings[0].maxMarks, 160)
      assert.equal(testSeriesRankings[0].percentage, 87.5)
      assert.equal(testSeriesRankings[0].subjectCount, 2)
      assert.equal(testSeriesRankings[0].subjectDetails?.length, 2)
      assert.equal(testSeriesRankings[0].bestPeerSubject?.subject, "Science")
      assert.equal(testSeriesRankings[0].bestPeerSubject?.peerRank, 1)

      assert.equal(testSeriesRankings[1].studentName, "Priya")
      assert.equal(testSeriesRankings[1].score, 76)
      assert.equal(testSeriesRankings[1].maxMarks, 160)
      assert.equal(testSeriesRankings[1].percentage, 47.5)
      assert.equal(testSeriesRankings[1].bestPeerSubject?.subject, "Mathematics")
      assert.equal(testSeriesRankings[1].bestPeerSubject?.peerRank, 1)

      assert.equal(subjectTestRankings.length, 3)
      assert.equal(subjectTestRankings[0].studentName, "Priya")
      assert.equal(subjectTestRankings[0].title, "Mathematics Full Syllabus Mock")
      assert.equal(subjectTestRankings[0].percentage, 95)
      assert.equal(subjectTestRankings[1].studentName, "Aarav")
      assert.equal(subjectTestRankings[1].percentage, 90)
    }
  )

  return suite.summary()
}
