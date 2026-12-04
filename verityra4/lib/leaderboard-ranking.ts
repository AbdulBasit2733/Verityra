export type LeaderboardMode = "test-series" | "subject-test"

export interface LeaderboardEntry {
  rank: number
  studentName: string
  testTitle: string
  testSeriesId: string
  testSeriesTitle: string
  testId?: string
  subjectName?: string
  score: number
  maxMarks: number
  percentage: number
  attemptNumber: number
  submittedAt: string
  subjectsCompleted?: number
  totalSubjects?: number
}

export interface LeaderboardBoards {
  testSeriesRankings: LeaderboardEntry[]
  subjectTestRankings: LeaderboardEntry[]
}

export interface RawEvaluationRecord {
  totalMarksAwarded: number
  maxMarks: number
  percentage: number
  submission: {
    userId: string
    testSeriesId: string
    testId: string | null
    attemptNumber: number
    submittedAt: Date
    user: { name: string | null }
    test: {
      id: string
      title: string
      subject: string
      maxMarks: number
    } | null
    testSeries: {
      id: string
      title: string
      maxMarks: number
      tests: { id: string; maxMarks: number }[]
    }
  }
}

function roundScore(value: number): number {
  return Math.round(value * 100) / 100
}

export function buildLeaderboardBoards(
  records: RawEvaluationRecord[]
): LeaderboardBoards {
  // 1. Subject Test Rankings: best attempt per (userId, testId ?? testSeriesId)
  const subjectBestMap = new Map<string, RawEvaluationRecord>()
  for (const record of records) {
    const { userId, testSeriesId, testId, submittedAt } = record.submission
    const key = `${userId}:${testId ?? `series-${testSeriesId}`}`
    const existing = subjectBestMap.get(key)
    if (
      !existing ||
      record.percentage > existing.percentage ||
      (record.percentage === existing.percentage &&
        record.totalMarksAwarded > existing.totalMarksAwarded) ||
      (record.percentage === existing.percentage &&
        record.totalMarksAwarded === existing.totalMarksAwarded &&
        submittedAt.getTime() < existing.submission.submittedAt.getTime())
    ) {
      subjectBestMap.set(key, record)
    }
  }

  const subjectTestRankings = Array.from(subjectBestMap.values())
    .sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage
      if (b.totalMarksAwarded !== a.totalMarksAwarded) {
        return b.totalMarksAwarded - a.totalMarksAwarded
      }
      return (
        a.submission.submittedAt.getTime() - b.submission.submittedAt.getTime()
      )
    })
    .slice(0, 100)
    .map((item, index) => ({
      rank: index + 1,
      studentName: item.submission.user.name || "Anonymous Candidate",
      testTitle: item.submission.test?.title || item.submission.testSeries.title,
      testSeriesId: item.submission.testSeriesId,
      testSeriesTitle: item.submission.testSeries.title,
      testId: item.submission.testId ?? undefined,
      subjectName: item.submission.test?.subject ?? undefined,
      score: roundScore(item.totalMarksAwarded),
      maxMarks: roundScore(item.maxMarks),
      percentage: roundScore(item.percentage),
      attemptNumber: item.submission.attemptNumber,
      submittedAt: item.submission.submittedAt.toISOString(),
    }))

  // 2. Test Series Rankings: sum of best marks per subject / sum of all subject test maxMarks in series
  interface SeriesBucket {
    studentName: string
    testSeriesId: string
    testSeriesTitle: string
    seriesMaxMarks: number
    totalSubjects: number
    subjects: Map<
      string,
      {
        score: number
        maxMarks: number
        attemptNumber: number
        submittedAt: Date
      }
    >
  }

  const seriesBuckets = new Map<string, SeriesBucket>()

  for (const record of records) {
    const { userId, testSeriesId, testId, attemptNumber, submittedAt, user, testSeries } =
      record.submission
    const bucketKey = `${userId}:${testSeriesId}`

    let bucket = seriesBuckets.get(bucketKey)
    if (!bucket) {
      const totalSubjectMarks = testSeries.tests.reduce(
        (sum, t) => sum + t.maxMarks,
        0
      )
      bucket = {
        studentName: user.name || "Anonymous Candidate",
        testSeriesId,
        testSeriesTitle: testSeries.title,
        seriesMaxMarks:
          totalSubjectMarks > 0 ? totalSubjectMarks : testSeries.maxMarks,
        totalSubjects: testSeries.tests.length > 0 ? testSeries.tests.length : 1,
        subjects: new Map(),
      }
      seriesBuckets.set(bucketKey, bucket)
    }

    const subjectKey = testId ?? "series-root"
    const existingSubject = bucket.subjects.get(subjectKey)
    if (
      !existingSubject ||
      record.totalMarksAwarded > existingSubject.score ||
      (record.totalMarksAwarded === existingSubject.score &&
        submittedAt.getTime() < existingSubject.submittedAt.getTime())
    ) {
      bucket.subjects.set(subjectKey, {
        score: record.totalMarksAwarded,
        maxMarks: record.maxMarks,
        attemptNumber,
        submittedAt,
      })
    }
  }

  const testSeriesRankings = Array.from(seriesBuckets.values())
    .map((bucket) => {
      let obtained = 0
      let maxAttempt = 1
      let latestSubmittedAt = 0

      for (const subj of bucket.subjects.values()) {
        obtained += subj.score
        if (subj.attemptNumber > maxAttempt) maxAttempt = subj.attemptNumber
        const ts = subj.submittedAt.getTime()
        if (ts > latestSubmittedAt) latestSubmittedAt = ts
      }

      const maxMarks = bucket.seriesMaxMarks
      const percentage = maxMarks > 0 ? (obtained / maxMarks) * 100 : 0

      return {
        studentName: bucket.studentName,
        testTitle: bucket.testSeriesTitle,
        testSeriesId: bucket.testSeriesId,
        testSeriesTitle: bucket.testSeriesTitle,
        score: roundScore(obtained),
        maxMarks: roundScore(maxMarks),
        percentage: roundScore(percentage),
        attemptNumber: maxAttempt,
        submittedAt: new Date(latestSubmittedAt || Date.now()).toISOString(),
        subjectsCompleted: bucket.subjects.size,
        totalSubjects: bucket.totalSubjects,
      }
    })
    .sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage
      if (b.score !== a.score) return b.score - a.score
      return (
        new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
      )
    })
    .slice(0, 100)
    .map((item, index) => ({
      rank: index + 1,
      ...item,
    }))

  return { testSeriesRankings, subjectTestRankings }
}
