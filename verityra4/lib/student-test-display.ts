export interface DisplaySubjectTestRef {
  id: string
  title: string
  subject?: string | null
  maxMarks?: number | null
  durationMinutes?: number | null
}

export interface DisplayTestSeriesRef {
  id?: string | null
  title?: string | null
  maxMarks?: number | null
  durationMinutes?: number | null
  tests?: DisplaySubjectTestRef[]
}

export interface ResolvedStudentTestDisplay {
  subjectTestTitle: string
  seriesTitle: string | null
  subject: string | null
  targetWorkspaceId: string
  effectiveMaxMarks: number | null
  effectiveDurationMinutes: number | null
  isMultiSubjectBundle: boolean
}

function normalizeText(value: string | null | undefined): string {
  return (value || "").trim()
}

export function resolveSubjectAndSeriesDisplay(params: {
  test?: DisplaySubjectTestRef | null
  testSeries?: DisplayTestSeriesRef | null
  fallbackWorkspaceId?: string | null
  fallbackTitle?: string
}): ResolvedStudentTestDisplay {
  const {
    test,
    testSeries,
    fallbackWorkspaceId,
    fallbackTitle = "Subject Test",
  } = params

  const childTests = testSeries?.tests || []
  const effectiveTest =
    test || (childTests.length === 1 ? childTests[0] : null)

  const rawSeriesTitle = normalizeText(testSeries?.title)

  if (effectiveTest) {
    const rawTestTitle = normalizeText(effectiveTest.title)
    const rawSubject = normalizeText(effectiveTest.subject)
    const subjectTestTitle =
      rawTestTitle || rawSubject || rawSeriesTitle || fallbackTitle
    const seriesTitle =
      rawSeriesTitle &&
      rawSeriesTitle.toLowerCase() !== subjectTestTitle.toLowerCase()
        ? rawSeriesTitle
        : null

    return {
      subjectTestTitle,
      seriesTitle,
      subject: rawSubject || null,
      targetWorkspaceId:
        effectiveTest.id ||
        normalizeText(testSeries?.id) ||
        normalizeText(fallbackWorkspaceId),
      effectiveMaxMarks:
        effectiveTest.maxMarks ?? testSeries?.maxMarks ?? null,
      effectiveDurationMinutes:
        effectiveTest.durationMinutes ?? testSeries?.durationMinutes ?? null,
      isMultiSubjectBundle: false,
    }
  }

  const isMultiSubjectBundle = childTests.length > 1
  const subjectTestTitle = rawSeriesTitle || fallbackTitle

  return {
    subjectTestTitle,
    seriesTitle: isMultiSubjectBundle
      ? "Multi-subject test series — choose a subject test below to submit its answer sheet"
      : null,
    subject: null,
    targetWorkspaceId:
      normalizeText(testSeries?.id) || normalizeText(fallbackWorkspaceId),
    effectiveMaxMarks: testSeries?.maxMarks ?? null,
    effectiveDurationMinutes: testSeries?.durationMinutes ?? null,
    isMultiSubjectBundle,
  }
}

export interface FlattenableSubmissionItem {
  id?: string
  testId?: string | null
  attemptNumber: number
  status: string
  submittedAt?: Date | string
  evaluation?: {
    totalMarksAwarded: number
    maxMarks: number
    percentage: number
  } | null
}

export interface FlattenableSubjectTest {
  id: string
  title: string
  subject: string
  price?: number | null
  isStandalone?: boolean | null
  isPublished?: boolean | null
  maxMarks: number
  durationMinutes: number
  maxAttempts?: number | null
  standard?: string | null
}

export interface FlattenableRegistration {
  id: string
  testId?: string | null
  testSeriesId?: string | null
  attemptsUsed: number
  maxAttempts: number
  registeredAt: Date | string
  hasCompletedPayment?: boolean
  test?:
    | (FlattenableSubjectTest & {
        testSeriesId?: string | null
        testSeries?: {
          id: string
          title?: string | null
          standard?: string | null
        } | null
      })
    | null
  testSeries?: {
    id: string
    title: string
    type?: string | null
    price?: number | null
    bundlePrice?: number | null
    standard?: string | null
    maxMarks: number
    durationMinutes: number
    tests?: FlattenableSubjectTest[]
  } | null
  submissions: FlattenableSubmissionItem[]
}

export type StudentEnrollmentOrigin = "BUNDLE" | "SINGLE_TEST"

export interface FlattenedSubjectTestRow {
  id: string
  testSeriesId: string
  testId: string | null
  testTitle: string
  seriesTitle: string | null
  subject: string | null
  standard: string | null
  enrollmentOrigin: StudentEnrollmentOrigin
  isPendingCatalogContainer?: boolean
  submissionsBlockedReason?: string | null
  maxMarks: number
  durationMinutes: number
  attemptsUsed: number
  maxAttempts: number
  registeredAt: string
  submissionCount: number
  latestStatus: string | null
  latestMarksAwarded: number | null
  latestPercentage: number | null
  price: number
  isPaid: boolean
}

function toIsoString(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString()
}

export function stripLeadingSeriesPrefix(
  testTitle: string,
  seriesTitle?: string | null
): string {
  const cleanTest = normalizeText(testTitle)
  const cleanSeries = normalizeText(seriesTitle)
  if (!cleanTest || !cleanSeries) return cleanTest

  for (const sep of [" — ", " - ", ": "]) {
    const prefix = `${cleanSeries}${sep}`
    if (
      cleanTest.toLowerCase().startsWith(prefix.toLowerCase()) &&
      cleanTest.length > prefix.length + 2
    ) {
      return cleanTest.slice(prefix.length).trim()
    }
  }
  return cleanTest
}

export interface EligibleRegistrationCandidate {
  testId?: string | null
  testSeriesId?: string | null
  hasCompletedPayment?: boolean
  test?: {
    price?: number | null
    isStandalone?: boolean | null
    testSeriesId?: string | null
    testSeries?: { id: string } | null
  } | null
}

/**
 * Excludes orphaned lazy per-subject registrations left behind after a paid
 * bundle refund (`payment == null` on a paid/bundle-only subject test with no
 * active parent bundle registration).
 */
export function filterEligibleStudentRegistrations<
  T extends EligibleRegistrationCandidate,
>(registrations: T[]): T[] {
  const activeBundleSeriesIds = new Set<string>()
  for (const reg of registrations) {
    if (!reg.testId && reg.testSeriesId) {
      activeBundleSeriesIds.add(reg.testSeriesId)
    }
  }

  return registrations.filter((reg) => {
    if (!reg.testId || reg.hasCompletedPayment) return true
    const t = reg.test
    if (!t) return false
    const isPaidOrBundleOnly =
      (t.price ?? 0) > 0 || t.isStandalone === false
    if (!isPaidOrBundleOnly) return true
    const parentId = t.testSeries?.id || t.testSeriesId || reg.testSeriesId
    return Boolean(parentId && activeBundleSeriesIds.has(parentId))
  })
}

/**
 * Expands direct Subject Test registrations and multi-subject Bundle registrations
 * into one deduplicated, flat list of Subject Tests with latest evaluated marks.
 */
export function flattenRegistrationsToSubjectTests(
  registrations: FlattenableRegistration[]
): FlattenedSubjectTestRow[] {
  const allSubmissions: Array<
    FlattenableSubmissionItem & { parentSeriesId?: string | null }
  > = []
  const seenSubKeys = new Set<string>()

  for (const reg of registrations) {
    const parentSeriesId =
      (!reg.testId ? reg.testSeriesId : null) ||
      reg.test?.testSeries?.id ||
      reg.test?.testSeriesId ||
      reg.testSeriesId ||
      null
    for (const sub of reg.submissions || []) {
      const subKey =
        sub.id ||
        `${reg.id}:${sub.testId || "none"}:${sub.attemptNumber}:${String(sub.submittedAt || "")}`
      if (!seenSubKeys.has(subKey)) {
        seenSubKeys.add(subKey)
        allSubmissions.push({ ...sub, parentSeriesId })
      }
    }
  }

  type InternalRow = FlattenedSubjectTestRow & {
    hasDirectReg: boolean
    hasBundleReg: boolean
  }

  const rowsByKey = new Map<string, InternalRow>()
  const rowOrder: string[] = []

  const upsertSubjectRow = (
    key: string,
    candidate: FlattenedSubjectTestRow,
    isDirectReg: boolean,
    isBundleReg: boolean
  ) => {
    const existing = rowsByKey.get(key)
    if (!existing) {
      rowsByKey.set(key, {
        ...candidate,
        hasDirectReg: isDirectReg,
        hasBundleReg: isBundleReg,
      })
      rowOrder.push(key)
      return
    }

    const mergedHasDirect = existing.hasDirectReg || isDirectReg
    const mergedHasBundle = existing.hasBundleReg || isBundleReg
    const preferCandidateCore = isDirectReg && !existing.hasDirectReg
    const core = preferCandidateCore ? candidate : existing

    rowsByKey.set(key, {
      ...core,
      seriesTitle: core.seriesTitle || existing.seriesTitle || candidate.seriesTitle,
      standard: core.standard || existing.standard || candidate.standard,
      enrollmentOrigin: mergedHasBundle ? "BUNDLE" : "SINGLE_TEST",
      attemptsUsed: Math.max(existing.attemptsUsed, candidate.attemptsUsed),
      maxAttempts: Math.max(existing.maxAttempts, candidate.maxAttempts),
      submissionCount: Math.max(
        existing.submissionCount,
        candidate.submissionCount
      ),
      latestStatus: core.latestStatus || existing.latestStatus || candidate.latestStatus,
      latestMarksAwarded:
        core.latestMarksAwarded ??
        existing.latestMarksAwarded ??
        candidate.latestMarksAwarded,
      latestPercentage:
        core.latestPercentage ??
        existing.latestPercentage ??
        candidate.latestPercentage,
      price: candidate.price || existing.price,
      isPaid: existing.isPaid || candidate.isPaid,
      hasDirectReg: mergedHasDirect,
      hasBundleReg: mergedHasBundle,
    })
  }

  for (const reg of registrations) {
    const regIso = toIsoString(reg.registeredAt)

    // 1. Direct single-subject registration (even if legacy dirty row also has testSeriesId set)
    if (reg.testId && reg.test) {
      const t = reg.test
      const linkedSeriesId =
        t.testSeries?.id || t.testSeriesId || null
      const parentSeriesId = linkedSeriesId || t.id
      const rawSeriesTitle = normalizeText(t.testSeries?.title) || null
      const cleanedTitle = stripLeadingSeriesPrefix(t.title, rawSeriesTitle)
      const matchingSubs = allSubmissions
        .filter((s) => s.testId === t.id)
        .sort((a, b) => b.attemptNumber - a.attemptNumber)
      const latestEvaluated = matchingSubs.find((s) => Boolean(s.evaluation))
      const price = t.price ?? 0

      upsertSubjectRow(
        `test:${t.id}`,
        {
          id: `subject-${t.id}`,
          testSeriesId: parentSeriesId,
          testId: t.id,
          testTitle: cleanedTitle,
          seriesTitle:
            rawSeriesTitle &&
            rawSeriesTitle.toLowerCase() !== cleanedTitle.toLowerCase()
              ? rawSeriesTitle
              : null,
          subject: t.subject || null,
          standard: t.testSeries?.standard || t.standard || null,
          enrollmentOrigin: "SINGLE_TEST",
          submissionsBlockedReason: !linkedSeriesId
            ? "Pending test series assignment"
            : null,
          maxMarks: t.maxMarks ?? 100,
          durationMinutes: t.durationMinutes ?? 180,
          attemptsUsed: Math.max(reg.attemptsUsed, matchingSubs.length),
          maxAttempts: Math.max(reg.maxAttempts || 0, t.maxAttempts || 0) || 3,
          registeredAt: regIso,
          submissionCount: matchingSubs.length,
          latestStatus: matchingSubs[0]?.status || null,
          latestMarksAwarded:
            latestEvaluated?.evaluation?.totalMarksAwarded ?? null,
          latestPercentage: latestEvaluated?.evaluation?.percentage ?? null,
          price,
          isPaid: price > 0 || Boolean(reg.hasCompletedPayment),
        },
        true,
        false
      )
      continue
    }

    // 2. Bundle / Series-level registration (`reg.testId == null`)
    if (!reg.testId && reg.testSeries) {
      const ts = reg.testSeries
      const allChildTests = ts.tests || []
      const seriesPrice = ts.bundlePrice ?? ts.price ?? 0
      const isSeriesPaid =
        seriesPrice > 0 || Boolean(reg.hasCompletedPayment)
      const isSingleTestSeries = allChildTests.length === 1

      const visibleChildTests = allChildTests.filter((ct) => {
        if (ct.isPublished !== false) return true
        return allSubmissions.some((s) => s.testId === ct.id)
      })

      if (visibleChildTests.length > 0) {
        for (const ct of visibleChildTests) {
          const matchingSubs = allSubmissions
            .filter(
              (s) =>
                s.testId === ct.id ||
                (isSingleTestSeries &&
                  !s.testId &&
                  s.parentSeriesId === ts.id)
            )
            .sort((a, b) => b.attemptNumber - a.attemptNumber)
          const latestEvaluated = matchingSubs.find((s) =>
            Boolean(s.evaluation)
          )
          const cleanedTitle = stripLeadingSeriesPrefix(ct.title, ts.title)

          upsertSubjectRow(
            `test:${ct.id}`,
            {
              id: `subject-${ct.id}`,
              testSeriesId: ts.id,
              testId: ct.id,
              testTitle: cleanedTitle,
              seriesTitle:
                ts.title.toLowerCase() !== cleanedTitle.toLowerCase()
                  ? ts.title
                  : null,
              subject: ct.subject || null,
              standard: ts.standard || null,
              enrollmentOrigin: "BUNDLE",
              maxMarks: ct.maxMarks ?? ts.maxMarks ?? 100,
              durationMinutes:
                ct.durationMinutes ?? ts.durationMinutes ?? 180,
              attemptsUsed: matchingSubs.length,
              maxAttempts:
                Math.max(reg.maxAttempts || 0, ct.maxAttempts || 0) || 3,
              registeredAt: regIso,
              submissionCount: matchingSubs.length,
              latestStatus: matchingSubs[0]?.status || null,
              latestMarksAwarded:
                latestEvaluated?.evaluation?.totalMarksAwarded ?? null,
              latestPercentage:
                latestEvaluated?.evaluation?.percentage ?? null,
              price: seriesPrice,
              isPaid: isSeriesPaid,
            },
            false,
            true
          )
        }

        // Preserve any legacy unlinked (`testId: null`) submissions if series later grew beyond 1 test
        if (!isSingleTestSeries) {
          const legacyUnlinkedSubs = allSubmissions
            .filter((s) => !s.testId && s.parentSeriesId === ts.id)
            .sort((a, b) => b.attemptNumber - a.attemptNumber)
          if (legacyUnlinkedSubs.length > 0) {
            const latestEvaluated = legacyUnlinkedSubs.find((s) =>
              Boolean(s.evaluation)
            )
            upsertSubjectRow(
              `series:${ts.id}:legacy`,
              {
                id: `${reg.id}-legacy`,
                testSeriesId: ts.id,
                testId: null,
                testTitle: `${ts.title} (Previous Attempts)`,
                seriesTitle: ts.title,
                subject: null,
                standard: ts.standard || null,
                enrollmentOrigin: "BUNDLE",
                maxMarks: ts.maxMarks ?? 100,
                durationMinutes: ts.durationMinutes ?? 180,
                attemptsUsed: legacyUnlinkedSubs.length,
                maxAttempts: reg.maxAttempts || 3,
                registeredAt: regIso,
                submissionCount: legacyUnlinkedSubs.length,
                latestStatus: legacyUnlinkedSubs[0]?.status || null,
                latestMarksAwarded:
                  latestEvaluated?.evaluation?.totalMarksAwarded ?? null,
                latestPercentage:
                  latestEvaluated?.evaluation?.percentage ?? null,
                price: seriesPrice,
                isPaid: isSeriesPaid,
              },
              false,
              true
            )
          }
        }
      } else {
        // Either a BUNDLE whose subject tests haven't been published yet, or a legacy 0-child SINGLE_TEST series
        const isBundleContainer =
          ts.type === "BUNDLE" || allChildTests.length > 0
        const matchingSubs = [...(reg.submissions || [])].sort(
          (a, b) => b.attemptNumber - a.attemptNumber
        )
        const latestEvaluated = matchingSubs.find((s) =>
          Boolean(s.evaluation)
        )
        upsertSubjectRow(
          `series:${ts.id}`,
          {
            id: reg.id,
            testSeriesId: ts.id,
            testId: null,
            testTitle: ts.title,
            seriesTitle: null,
            subject: null,
            standard: ts.standard || null,
            enrollmentOrigin: isBundleContainer ? "BUNDLE" : "SINGLE_TEST",
            isPendingCatalogContainer:
              isBundleContainer && matchingSubs.length === 0,
            maxMarks: ts.maxMarks ?? 100,
            durationMinutes: ts.durationMinutes ?? 180,
            attemptsUsed: isBundleContainer ? matchingSubs.length : reg.attemptsUsed,
            maxAttempts: reg.maxAttempts || 3,
            registeredAt: regIso,
            submissionCount: matchingSubs.length,
            latestStatus: matchingSubs[0]?.status || null,
            latestMarksAwarded:
              latestEvaluated?.evaluation?.totalMarksAwarded ?? null,
            latestPercentage: latestEvaluated?.evaluation?.percentage ?? null,
            price: seriesPrice,
            isPaid: isSeriesPaid,
          },
          true,
          isBundleContainer
        )
      }
    }
  }

  return rowOrder.map((key) => {
    const item = rowsByKey.get(key)!
    const { hasDirectReg: _d, hasBundleReg: _b, ...clean } = item
    void _d
    void _b
    return clean
  })
}
