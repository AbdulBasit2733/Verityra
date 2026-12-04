"use server"

import { prisma, isDatabaseConnected } from "@/lib/prisma"
import { EvaluationStatus } from "@prisma/client"
import {
  buildLeaderboardBoards,
  type LeaderboardBoards,
  type LeaderboardEntry,
} from "@/lib/leaderboard-ranking"

export type { LeaderboardEntry, LeaderboardBoards }

function getFallbackBoards(): LeaderboardBoards {
  const now = Date.now()
  return {
    testSeriesRankings: [
      {
        rank: 1,
        studentName: "Aarav Sharma",
        testTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        testSeriesId: "mock-series-1",
        testSeriesTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        score: 338,
        maxMarks: 400,
        percentage: 84.5,
        attemptNumber: 1,
        submittedAt: new Date(now - 86400000 * 2).toISOString(),
        subjectsCompleted: 4,
        totalSubjects: 4,
      },
      {
        rank: 2,
        studentName: "Priya Patel",
        testTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        testSeriesId: "mock-series-1",
        testSeriesTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        score: 324,
        maxMarks: 400,
        percentage: 81.0,
        attemptNumber: 1,
        submittedAt: new Date(now - 86400000 * 3).toISOString(),
        subjectsCompleted: 4,
        totalSubjects: 4,
      },
      {
        rank: 3,
        studentName: "Rohan Verma",
        testTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        testSeriesId: "mock-series-1",
        testSeriesTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        score: 310,
        maxMarks: 400,
        percentage: 77.5,
        attemptNumber: 2,
        submittedAt: new Date(now - 86400000 * 1).toISOString(),
        subjectsCompleted: 4,
        totalSubjects: 4,
      },
    ],
    subjectTestRankings: [
      {
        rank: 1,
        studentName: "Aarav Sharma",
        testTitle: "General Studies Paper I — Indian Heritage, Culture & Geography",
        testSeriesId: "mock-series-1",
        testSeriesTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        testId: "mock-test-1",
        subjectName: "General Studies I",
        score: 84.5,
        maxMarks: 100,
        percentage: 84.5,
        attemptNumber: 1,
        submittedAt: new Date(now - 86400000 * 2).toISOString(),
      },
      {
        rank: 2,
        studentName: "Priya Patel",
        testTitle: "General Studies Paper I — Indian Heritage, Culture & Geography",
        testSeriesId: "mock-series-1",
        testSeriesTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        testId: "mock-test-1",
        subjectName: "General Studies I",
        score: 81.0,
        maxMarks: 100,
        percentage: 81.0,
        attemptNumber: 1,
        submittedAt: new Date(now - 86400000 * 3).toISOString(),
      },
      {
        rank: 3,
        studentName: "Rohan Verma",
        testTitle: "General Studies Paper II — Governance, Constitution & Polity",
        testSeriesId: "mock-series-1",
        testSeriesTitle: "UPSC Civil Services Mains Complete Test Series 2026",
        testId: "mock-test-2",
        subjectName: "General Studies II",
        score: 77.5,
        maxMarks: 100,
        percentage: 77.5,
        attemptNumber: 2,
        submittedAt: new Date(now - 86400000 * 1).toISOString(),
      },
    ],
  }
}

/**
 * Server Action: Fetch both Test Series (aggregated) and Subject Test rankings
 */
export async function getLeaderboardBoardsAction(
  testSeriesId?: string
): Promise<LeaderboardBoards> {
  const dbConnected = await isDatabaseConnected()
  if (!dbConnected) {
    return getFallbackBoards()
  }

  const evaluations = await prisma.evaluation.findMany({
    where: {
      status: {
        in: [
          EvaluationStatus.COMPLETED,
          EvaluationStatus.APPROVED,
          EvaluationStatus.ADJUSTED,
        ],
      },
      submission: {
        testSeries: {
          resultsPublished: true,
          ...(testSeriesId ? { id: testSeriesId } : {}),
        },
      },
    },
    select: {
      totalMarksAwarded: true,
      maxMarks: true,
      percentage: true,
      submission: {
        select: {
          userId: true,
          testSeriesId: true,
          testId: true,
          attemptNumber: true,
          submittedAt: true,
          user: { select: { name: true } },
          test: {
            select: {
              id: true,
              title: true,
              subject: true,
              maxMarks: true,
            },
          },
          testSeries: {
            select: {
              id: true,
              title: true,
              maxMarks: true,
              tests: {
                where: { isPublished: true },
                select: { id: true, maxMarks: true },
              },
            },
          },
        },
      },
    },
    orderBy: [
      { totalMarksAwarded: "desc" },
      { submission: { submittedAt: "asc" } },
    ],
    take: 500,
  })

  return buildLeaderboardBoards(evaluations)
}

/**
 * Server Action: Fetch Leaderboard Rankings for Published Test Series
 */
export async function getLeaderboardAction(
  testSeriesId?: string
): Promise<LeaderboardEntry[]> {
  const boards = await getLeaderboardBoardsAction(testSeriesId)
  return boards.testSeriesRankings
}
