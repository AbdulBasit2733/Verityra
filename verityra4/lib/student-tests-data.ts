import { PaymentStatus, RegistrationStatus } from "@prisma/client"
import "server-only"
import { prisma } from "@/lib/prisma"
import {
  filterEligibleStudentRegistrations,
  flattenRegistrationsToSubjectTests,
} from "@/lib/student-test-display"
import type { RegisteredTestRow } from "@/components/student/tests/student-registered-tests-client"

export async function loadStudentTests(userId: string) {
  let tests: RegisteredTestRow[] = []

  const registrations = await prisma.testRegistration.findMany({
    where: {
      userId: userId,
      status: { not: RegistrationStatus.CANCELLED },
      OR: [{ payment: null }, { payment: { status: PaymentStatus.COMPLETED } }],
    },
    include: {
      payment: {
        select: {
          id: true,
          status: true,
          amount: true,
        },
      },
      testSeries: {
        select: {
          id: true,
          title: true,
          type: true,
          price: true,
          bundlePrice: true,
          standard: true,
          maxMarks: true,
          durationMinutes: true,
          tests: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              subject: true,
              price: true,
              isStandalone: true,
              isPublished: true,
              maxMarks: true,
              durationMinutes: true,
              maxAttempts: true,
            },
          },
        },
      },
      test: {
        select: {
          id: true,
          title: true,
          subject: true,
          price: true,
          isStandalone: true,
          isPublished: true,
          maxMarks: true,
          durationMinutes: true,
          maxAttempts: true,
          testSeriesId: true,
          testSeries: {
            select: {
              id: true,
              title: true,
              standard: true,
            },
          },
        },
      },
      submissions: {
        orderBy: { attemptNumber: "desc" },
        select: {
          id: true,
          testId: true,
          attemptNumber: true,
          status: true,
          submittedAt: true,
          evaluation: {
            select: {
              totalMarksAwarded: true,
              maxMarks: true,
              percentage: true,
            },
          },
        },
      },
    },
    orderBy: { registeredAt: "desc" },
  })

  const eligible = filterEligibleStudentRegistrations(
    registrations.map((reg) => ({
      ...reg,
      submissions: reg.submissions.map((sub) =>
        sub.status === "COMPLETED" ? sub : { ...sub, evaluation: null }
      ),
      hasCompletedPayment: Boolean(reg.payment),
    }))
  )

  tests = flattenRegistrationsToSubjectTests(eligible)

  return tests
}
