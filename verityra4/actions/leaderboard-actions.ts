"use server"

import { prisma, isDatabaseConnected } from "@/lib/prisma"
import { EvaluationStatus } from "@prisma/client"
import {
  buildLeaderboardBoards,
  type LeaderboardBoards,
  type LeaderboardEntry,
  type RawEvaluationRecord,
} from "@/lib/leaderboard-ranking"

export type { LeaderboardEntry, LeaderboardBoards }

function getFallbackBoards(): LeaderboardBoards {
  const now = Date.now()
  const seriesTests = [
    { id: "mock-math", maxMarks: 100 },
    { id: "mock-sci", maxMarks: 100 },
    { id: "mock-eng", maxMarks: 100 },
    { id: "mock-sst", maxMarks: 100 },
  ]
  const seriesMeta = {
    id: "mock-series-1",
    title: "SSC 10th Board Complete Prelim Test Series",
    standard: "10th",
    maxMarks: 400,
    tests: seriesTests,
  }

  const makeMock = (
    userId: string,
    name: string,
    testId: string,
    title: string,
    subject: string,
    marks: number,
    daysAgo: number
  ): RawEvaluationRecord => ({
    totalMarksAwarded: marks,
    maxMarks: 100,
    percentage: marks,
    submission: {
      userId,
      testSeriesId: seriesMeta.id,
      testId,
      attemptNumber: 1,
      submittedAt: new Date(now - 86400000 * daysAgo),
      user: { name },
      test: { id: testId, title, subject, maxMarks: 100 },
      testSeries: seriesMeta,
    },
  })

  return buildLeaderboardBoards([
    makeMock("stu-1", "Ananya Deshmukh", "mock-math", "Mathematics Full Syllabus Mock", "Mathematics", 98, 2),
    makeMock("stu-1", "Ananya Deshmukh", "mock-sci", "Science & Technology Mock", "Science", 95, 2),
    makeMock("stu-1", "Ananya Deshmukh", "mock-eng", "English Language & Literature", "English", 92, 2),
    makeMock("stu-1", "Ananya Deshmukh", "mock-sst", "Social Studies Board Mock", "Social Studies", 94, 2),

    makeMock("stu-2", "Rohan Joshi", "mock-math", "Mathematics Full Syllabus Mock", "Mathematics", 94, 3),
    makeMock("stu-2", "Rohan Joshi", "mock-sci", "Science & Technology Mock", "Science", 97, 3),
    makeMock("stu-2", "Rohan Joshi", "mock-eng", "English Language & Literature", "English", 90, 3),
    makeMock("stu-2", "Rohan Joshi", "mock-sst", "Social Studies Board Mock", "Social Studies", 93, 3),

    makeMock("stu-3", "Sneha Patil", "mock-math", "Mathematics Full Syllabus Mock", "Mathematics", 91, 1),
    makeMock("stu-3", "Sneha Patil", "mock-sci", "Science & Technology Mock", "Science", 92, 1),
    makeMock("stu-3", "Sneha Patil", "mock-eng", "English Language & Literature", "English", 96, 1),
    makeMock("stu-3", "Sneha Patil", "mock-sst", "Social Studies Board Mock", "Social Studies", 89, 1),

    makeMock("stu-4", "Aarav Kulkarni", "mock-math", "Mathematics Full Syllabus Mock", "Mathematics", 95, 4),
    makeMock("stu-4", "Aarav Kulkarni", "mock-sci", "Science & Technology Mock", "Science", 88, 4),
    makeMock("stu-4", "Aarav Kulkarni", "mock-eng", "English Language & Literature", "English", 86, 4),
    makeMock("stu-4", "Aarav Kulkarni", "mock-sst", "Social Studies Board Mock", "Social Studies", 91, 4),
  ])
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
              standard: true,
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
