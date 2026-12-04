export type LeaderboardMode = "test-series" | "subject-test"

export interface SubjectPeerDetail {
  testId: string
  label: string
  subject: string
  marks: number
  maxMarks: number
  percentage: number
  peerRank: number
  cohortAvg: number
  diffFromAvg: number
}

export interface LeaderboardEntry {
  rank: number
  userId: string
  studentName: string
  testTitle: string
  testSeriesId: string
  testSeriesTitle: string
  standard?: string
  testId?: string
  subjectName?: string
  score: number
  maxMarks: number
  percentage: number
  attemptNumber: number
  submittedAt: string
  subjectsCompleted?: number
  totalSubjects?: number
  subjectDetails?: SubjectPeerDetail[]
  bestPeerSubject?: SubjectPeerDetail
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
      standard?: string | null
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

  // Compute per-subject peer rank & cohort average across all best attempts for each subject/test key
  const subjectGroupMap = new Map<string, RawEvaluationRecord[]>()
  for (const record of subjectBestMap.values()) {
    const groupKey =
      record.submission.testId ?? `series-${record.submission.testSeriesId}`
    const list = subjectGroupMap.get(groupKey)
    if (list) list.push(record)
    else subjectGroupMap.set(groupKey, [record])
  }

  const peerMetaByUserAndKey = new Map<
    string,
    { peerRank: number; cohortAvg: number; diffFromAvg: number }
  >()

  for (const [groupKey, group] of subjectGroupMap.entries()) {
    const sorted = [...group].sort((a, b) => {
      if (b.totalMarksAwarded !== a.totalMarksAwarded) {
        return b.totalMarksAwarded - a.totalMarksAwarded
      }
      return (
        a.submission.submittedAt.getTime() - b.submission.submittedAt.getTime()
      )
    })
    const avg =
      sorted.reduce((sum, r) => sum + r.totalMarksAwarded, 0) / sorted.length
    let currentRank = 1
    sorted.forEach((rec, idx) => {
      if (
        idx > 0 &&
        rec.totalMarksAwarded < sorted[idx - 1].totalMarksAwarded
      ) {
        currentRank = idx + 1
      }
      peerMetaByUserAndKey.set(`${rec.submission.userId}:${groupKey}`, {
        peerRank: currentRank,
        cohortAvg: roundScore(avg),
        diffFromAvg: roundScore(rec.totalMarksAwarded - avg),
      })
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
      const peerMeta = peerMetaByUserAndKey.get(
        `${item.submission.userId}:${groupKey}`
      )
      const detail: SubjectPeerDetail = {
        testId: groupKey,
        label: item.submission.test?.title || item.submission.testSeries.title,
        subject: item.submission.test?.subject || item.submission.testSeries.title,
        marks: roundScore(item.totalMarksAwarded),
        maxMarks: roundScore(item.maxMarks),
        percentage: roundScore(item.percentage),
        peerRank: peerMeta?.peerRank ?? index + 1,
        cohortAvg: peerMeta?.cohortAvg ?? roundScore(item.totalMarksAwarded),
        diffFromAvg: peerMeta?.diffFromAvg ?? 0,
      }
      return {
        rank: index + 1,
        userId: item.submission.userId,
        studentName: item.submission.user.name || "Anonymous Candidate",
        testTitle: detail.label,
        testSeriesId: item.submission.testSeriesId,
        testSeriesTitle: item.submission.testSeries.title,
        standard: item.submission.testSeries.standard ?? undefined,
        testId: item.submission.testId ?? undefined,
        subjectName: item.submission.test?.subject ?? undefined,
        score: detail.marks,
        maxMarks: detail.maxMarks,
        percentage: detail.percentage,
        attemptNumber: item.submission.attemptNumber,
        submittedAt: item.submission.submittedAt.toISOString(),
        subjectDetails: [detail],
        bestPeerSubject: detail,
      }
    })

  // 2. Test Series Rankings: sum of best marks per subject / sum of all subject test maxMarks in series
  interface SeriesBucket {
    userId: string
    studentName: string
    testSeriesId: string
    testSeriesTitle: string
    standard?: string
    seriesMaxMarks: number
    totalSubjects: number
    subjects: Map<
      string,
      {
        testId: string
        label: string
        subject: string
        score: number
        maxMarks: number
        percentage: number
        attemptNumber: number
        submittedAt: Date
      }
    >
  }

  const seriesBuckets = new Map<string, SeriesBucket>()

  for (const record of records) {
    const {
      userId,
      testSeriesId,
      testId,
      attemptNumber,
      submittedAt,
      user,
      test,
      testSeries,
    } = record.submission
    const bucketKey = `${userId}:${testSeriesId}`

    let bucket = seriesBuckets.get(bucketKey)
    if (!bucket) {
      const totalSubjectMarks = testSeries.tests.reduce(
        (sum, t) => sum + t.maxMarks,
        0
      )
      bucket = {
        userId,
        studentName: user.name || "Anonymous Candidate",
        testSeriesId,
        testSeriesTitle: testSeries.title,
        standard: testSeries.standard ?? undefined,
        seriesMaxMarks:
          totalSubjectMarks > 0 ? totalSubjectMarks : testSeries.maxMarks,
        totalSubjects: testSeries.tests.length > 0 ? testSeries.tests.length : 1,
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
        label: test?.title || testSeries.title,
        subject: test?.subject || testSeries.title,
        score: record.totalMarksAwarded,
        maxMarks: record.maxMarks,
        percentage: record.percentage,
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
      const subjectDetails: SubjectPeerDetail[] = []

      for (const subj of bucket.subjects.values()) {
        obtained += subj.score
        if (subj.attemptNumber > maxAttempt) maxAttempt = subj.attemptNumber
        const ts = subj.submittedAt.getTime()
        if (ts > latestSubmittedAt) latestSubmittedAt = ts

        const peerMeta = peerMetaByUserAndKey.get(
          `${bucket.userId}:${subj.testId}`
        )
        subjectDetails.push({
          testId: subj.testId,
          label: subj.label,
          subject: subj.subject,
          marks: roundScore(subj.score),
          maxMarks: roundScore(subj.maxMarks),
          percentage: roundScore(subj.percentage),
          peerRank: peerMeta?.peerRank ?? 1,
          cohortAvg: peerMeta?.cohortAvg ?? roundScore(subj.score),
          diffFromAvg: peerMeta?.diffFromAvg ?? 0,
        })
      }

      // Strongest subject vs peers: lowest peerRank, tie-broken by highest percentage then marks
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
        testTitle: bucket.testSeriesTitle,
        testSeriesId: bucket.testSeriesId,
        testSeriesTitle: bucket.testSeriesTitle,
        standard: bucket.standard,
        score: roundScore(obtained),
        maxMarks: roundScore(maxMarks),
        percentage: roundScore(percentage),
        attemptNumber: maxAttempt,
        submittedAt: new Date(latestSubmittedAt || Date.now()).toISOString(),
        subjectsCompleted: bucket.subjects.size,
        totalSubjects: bucket.totalSubjects,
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
