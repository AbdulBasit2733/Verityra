import { prisma } from "@/lib/prisma"
import { RegistrationStatus } from "@prisma/client"

export interface TestAccessResult {
  hasAccess: boolean
  isDirectEnrollment: boolean
  isBundleEnrollment: boolean
  bundleId?: string
  bundleTitle?: string
}

const VALID_READ_STATUSES: RegistrationStatus[] = [
  RegistrationStatus.ACTIVE,
  RegistrationStatus.COMPLETED,
]

export function canAccessModelAnswer(params: {
  role?: string | null
  submissions: Array<{
    testId?: string | null
    testSeriesId?: string | null
  }>
  target: {
    testId?: string | null
    testSeriesId?: string | null
    isSingleTestSeries?: boolean
  }
}): boolean {
  if (params.role === "ADMIN") return true
  const { target, submissions } = params
  if (!submissions.length) return false

  if (target.testId) {
    return submissions.some(
      (sub) =>
        sub.testId === target.testId ||
        (!sub.testId &&
          Boolean(target.isSingleTestSeries) &&
          Boolean(target.testSeriesId) &&
          sub.testSeriesId === target.testSeriesId)
    )
  }

  if (target.testSeriesId) {
    return submissions.some((sub) => sub.testSeriesId === target.testSeriesId)
  }

  return false
}

export function hasValidTestRegistration(
  registrations: Array<{
    testId?: string | null
    testSeriesId?: string | null
    status: string
  }>,
  targetTest: { id: string; testSeriesId?: string | null }
): {
  hasAccess: boolean
  isDirectEnrollment: boolean
  isBundleEnrollment: boolean
} {
  const valid = registrations.filter(
    (r) => r.status === "ACTIVE" || r.status === "COMPLETED"
  )
  const isDirect = valid.some((r) => r.testId === targetTest.id)
  const isBundle = Boolean(
    targetTest.testSeriesId &&
      valid.some(
        (r) => !r.testId && r.testSeriesId === targetTest.testSeriesId
      )
  )
  return {
    hasAccess: isDirect || isBundle,
    isDirectEnrollment: isDirect,
    isBundleEnrollment: isBundle,
  }
}

/**
 * Checks whether a candidate has access to an individual subject test.
 * Access is granted by an active/completed direct registration (`testId`)
 * OR an active/completed parent bundle registration (`testSeriesId` with `testId: null`).
 */
export async function checkStudentTestAccess(
  userId: string,
  testId: string
): Promise<boolean> {
  if (!userId || !testId) return false

  try {
    const test = await prisma.test.findUnique({
      where: { id: testId },
      select: { id: true, testSeriesId: true },
    })

    if (!test) return false

    const registrations = await prisma.testRegistration.findMany({
      where: {
        userId,
        status: { in: VALID_READ_STATUSES },
        OR: [
          { testId: test.id },
          ...(test.testSeriesId
            ? [{ testSeriesId: test.testSeriesId, testId: null }]
            : []),
        ],
      },
      select: { testId: true, testSeriesId: true, status: true },
    })

    return hasValidTestRegistration(registrations, test).hasAccess
  } catch (error) {
    console.error("[checkStudentTestAccess] Error verifying access:", error)
    return false
  }
}

/**
 * Detailed test access inspection including origin of enrollment (direct vs bundle).
 */
export async function getTestAccessStatus(
  userId: string | null | undefined,
  testId: string
): Promise<TestAccessResult> {
  if (!userId || !testId) {
    return {
      hasAccess: false,
      isDirectEnrollment: false,
      isBundleEnrollment: false,
    }
  }

  try {
    const test = await prisma.test.findUnique({
      where: { id: testId },
      select: {
        id: true,
        testSeriesId: true,
        testSeries: { select: { id: true, title: true } },
      },
    })

    if (!test) {
      return {
        hasAccess: false,
        isDirectEnrollment: false,
        isBundleEnrollment: false,
      }
    }

    const registrations = await prisma.testRegistration.findMany({
      where: {
        userId,
        status: { in: VALID_READ_STATUSES },
        OR: [
          { testId: test.id },
          ...(test.testSeriesId
            ? [{ testSeriesId: test.testSeriesId, testId: null }]
            : []),
        ],
      },
      select: {
        testId: true,
        testSeriesId: true,
        status: true,
      },
    })

    const resolved = hasValidTestRegistration(registrations, test)

    return {
      ...resolved,
      bundleId:
        resolved.isBundleEnrollment && test.testSeriesId
          ? test.testSeriesId
          : undefined,
      bundleTitle:
        resolved.isBundleEnrollment && test.testSeries
          ? test.testSeries.title
          : undefined,
    }
  } catch (error) {
    console.error("[getTestAccessStatus] Error checking access status:", error)
    return {
      hasAccess: false,
      isDirectEnrollment: false,
      isBundleEnrollment: false,
    }
  }
}

/**
 * Returns a set of all individual test IDs accessible to a student (both direct and bundle-inherited).
 */
export async function getStudentAccessibleTestIds(
  userId: string
): Promise<Set<string>> {
  if (!userId) return new Set()

  try {
    const registrations = await prisma.testRegistration.findMany({
      where: {
        userId,
        status: { in: VALID_READ_STATUSES },
      },
      select: {
        testId: true,
        testSeriesId: true,
        testSeries: {
          select: {
            tests: {
              where: { isPublished: true },
              select: { id: true },
            },
          },
        },
      },
    })

    const accessibleIds = new Set<string>()

    for (const reg of registrations) {
      if (reg.testId) {
        accessibleIds.add(reg.testId)
        continue
      }
      if (reg.testSeries?.tests) {
        for (const childTest of reg.testSeries.tests) {
          accessibleIds.add(childTest.id)
        }
      }
    }

    return accessibleIds
  } catch (error) {
    console.error(
      "[getStudentAccessibleTestIds] Error fetching accessible tests:",
      error
    )
    return new Set()
  }
}
