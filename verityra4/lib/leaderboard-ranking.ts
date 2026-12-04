export type LeaderboardMode = "test-series" | "subject-test"

export interface SubjectBreakdownItem {
  testId: string
  title: string
  subject: string
  marks: number
  maxMarks: number
  percentage: number
  peerRank: number
}

export interface LeaderboardEntry {
  rank: number
  userId: string
  studentName: string
  title: string
  testSeriesId: string
  testSeriesTitle: string
  standard?: string
  stream?: string
  testId?: string
  subject?: string
  score: number
  maxMarks: number
  percentage: number
  submittedAt: string
  subjectCount?: number
  subjectDetails?: SubjectBreakdownItem[]
  bestPeerSubject?: SubjectBreakdownItem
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
      standard?: string | null
      stream?: string | null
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
  // 1. Subject Test Rankings: best attempt per (userId, testId ?? series)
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

  // Compute peer rank within each individual subject test (same testId & eligible cohort)
  const testGroupMap = new Map<string, RawEvaluationRecord[]>()
  for (const record of subjectBestMap.values()) {
    const groupKey =
      record.submission.testId ?? `series-${record.submission.testSeriesId}`
    const list = testGroupMap.get(groupKey)
    if (list) list.push(record)
    else testGroupMap.set(groupKey, [record])
  }

  const peerRankByUserAndTest = new Map<string, number>()
  for (const [groupKey, group] of testGroupMap.entries()) {
    const sorted = [...group].sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage
      if (b.totalMarksAwarded !== a.totalMarksAwarded) {
        return b.totalMarksAwarded - a.totalMarksAwarded
      }
      return (
        a.submission.submittedAt.getTime() - b.submission.submittedAt.getTime()
      )
    })
    let currentRank = 1
    sorted.forEach((rec, idx) => {
      if (
        idx > 0 &&
        (rec.percentage < sorted[idx - 1].percentage ||
          rec.totalMarksAwarded < sorted[idx - 1].totalMarksAwarded)
      ) {
        currentRank = idx + 1
      }
      peerRankByUserAndTest.set(
        `${rec.submission.userId}:${groupKey}`,
        currentRank
      )
    })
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
    .map((item, index) => {
      const groupKey =
        item.submission.testId ?? `series-${item.submission.testSeriesId}`
      const peerRank =
        peerRankByUserAndTest.get(`${item.submission.userId}:${groupKey}`) ??
        index + 1
      const detail: SubjectBreakdownItem = {
        testId: groupKey,
        title: item.submission.test?.title || item.submission.testSeries.title,
        subject:
          item.submission.test?.subject || item.submission.testSeries.title,
        marks: roundScore(item.totalMarksAwarded),
        maxMarks: roundScore(item.maxMarks),
        percentage: roundScore(item.percentage),
        peerRank,
      }
      return {
        rank: index + 1,
        userId: item.submission.userId,
        studentName: item.submission.user.name || "Anonymous Student",
        title: detail.title,
        testSeriesId: item.submission.testSeriesId,
        testSeriesTitle: item.submission.testSeries.title,
        standard: item.submission.testSeries.standard ?? undefined,
        stream: item.submission.testSeries.stream ?? undefined,
        testId: item.submission.testId ?? undefined,
        subject: item.submission.test?.subject ?? undefined,
        score: detail.marks,
        maxMarks: detail.maxMarks,
        percentage: detail.percentage,
        submittedAt: item.submission.submittedAt.toISOString(),
        subjectDetails: [detail],
        bestPeerSubject: detail,
      }
    })

  // 2. Test Series Rankings: sum of best subject marks / sum of all published subject test maxMarks
  interface SeriesBucket {
    userId: string
    studentName: string
    testSeriesId: string
    title: string
    standard?: string
    stream?: string
    seriesMaxMarks: number
    subjectCount: number
    subjects: Map<
      string,
      {
        testId: string
        title: string
        subject: string
        score: number
        maxMarks: number
        percentage: number
        submittedAt: Date
      }
    >
  }

  const seriesBuckets = new Map<string, SeriesBucket>()

  for (const record of records) {
    const { userId, testSeriesId, testId, submittedAt, user, test, testSeries } =
      record.submission
    const bucketKey = `${userId}:${testSeriesId}`

    let bucket = seriesBuckets.get(bucketKey)
    if (!bucket) {
      const totalSubjectMarks = testSeries.tests.reduce(
        (sum, t) => sum + t.maxMarks,
        0
      )
      bucket = {
        userId,
        studentName: user.name || "Anonymous Student",
        testSeriesId,
        title: testSeries.title,
        standard: testSeries.standard ?? undefined,
        stream: testSeries.stream ?? undefined,
        seriesMaxMarks:
          totalSubjectMarks > 0 ? totalSubjectMarks : testSeries.maxMarks,
        subjectCount: testSeries.tests.length > 0 ? testSeries.tests.length : 1,
        subjects: new Map(),
      }
      seriesBuckets.set(bucketKey, bucket)
    }

    const subjectKey = testId ?? `series-${testSeriesId}`
    const existingSubject = bucket.subjects.get(subjectKey)
    if (
      !existingSubject ||
      record.totalMarksAwarded > existingSubject.score ||
      (record.totalMarksAwarded === existingSubject.score &&
        submittedAt.getTime() < existingSubject.submittedAt.getTime())
    ) {
      bucket.subjects.set(subjectKey, {
        testId: subjectKey,
        title: test?.title || testSeries.title,
        subject: test?.subject || testSeries.title,
        score: record.totalMarksAwarded,
        maxMarks: record.maxMarks,
        percentage: record.percentage,
        submittedAt,
      })
    }
  }

  const testSeriesRankings = Array.from(seriesBuckets.values())
    .map((bucket) => {
      let obtained = 0
      let latestSubmittedAt = 0
      const subjectDetails: SubjectBreakdownItem[] = []

      for (const subj of bucket.subjects.values()) {
        obtained += subj.score
        const ts = subj.submittedAt.getTime()
        if (ts > latestSubmittedAt) latestSubmittedAt = ts
        const peerRank =
          peerRankByUserAndTest.get(`${bucket.userId}:${subj.testId}`) ?? 1
        subjectDetails.push({
          testId: subj.testId,
          title: subj.title,
          subject: subj.subject,
          marks: roundScore(subj.score),
          maxMarks: roundScore(subj.maxMarks),
          percentage: roundScore(subj.percentage),
          peerRank,
        })
      }

      const bestPeerSubject = [...subjectDetails].sort((a, b) => {
        if (a.peerRank !== b.peerRank) return a.peerRank - b.peerRank
        if (b.percentage !== a.percentage) return b.percentage - a.percentage
        return b.marks - a.marks
      })[0]

      const maxMarks = bucket.seriesMaxMarks
      const percentage = maxMarks > 0 ? (obtained / maxMarks) * 100 : 0

      return {
        userId: bucket.userId,
        studentName: bucket.studentName,
        title: bucket.title,
        testSeriesId: bucket.testSeriesId,
        testSeriesTitle: bucket.title,
        standard: bucket.standard,
        stream: bucket.stream,
        score: roundScore(obtained),
        maxMarks: roundScore(maxMarks),
        percentage: roundScore(percentage),
        submittedAt: new Date(latestSubmittedAt || Date.now()).toISOString(),
        subjectCount: bucket.subjectCount,
        subjectDetails,
        bestPeerSubject,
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
