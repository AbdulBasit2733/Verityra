import "server-only"
import { prisma } from "@/lib/prisma"
import {
  resolveSubjectAndSeriesDisplay,
  stripLeadingSeriesPrefix,
} from "@/lib/student-test-display"
import type { StudentEvaluationRow } from "@/components/student/evaluations/types"

export async function loadStudentResults(userId: string) {
  let evaluations: StudentEvaluationRow[] = []

  const submissions = await prisma.submission.findMany({
    where: { userId: userId },
    orderBy: { submittedAt: "desc" },
    select: {
      id: true,
      testSeriesId: true,
      testId: true,
      attemptNumber: true,
      status: true,
      submittedAt: true,
      test: {
        select: { id: true, title: true, subject: true, maxMarks: true },
      },
      testSeries: {
        select: {
          id: true,
          title: true,
          maxMarks: true,
          tests: {
            select: { id: true, title: true, subject: true, maxMarks: true },
          },
        },
      },
      evaluation: {
        select: {
          totalMarksAwarded: true,
          maxMarks: true,
          percentage: true,
          evaluatedAt: true,
          legibilityWarning: true,
          uncertaintyFlag: true,
          _count: { select: { questions: true } },
        },
      },
    },
  })
  evaluations = submissions.map((submission) => {
    const display = resolveSubjectAndSeriesDisplay({
      test: submission.test,
      testSeries: submission.testSeries,
      fallbackWorkspaceId: submission.testSeriesId,
    })
    const released =
      submission.status === "COMPLETED" ? submission.evaluation : null
    return {
      submissionId: submission.id,
      testSeriesId: display.targetWorkspaceId,
      testTitle: stripLeadingSeriesPrefix(
        display.subjectTestTitle,
        submission.testSeries.title
      ),
      seriesTitle: display.seriesTitle,
      subject: display.subject,
      attemptNumber: submission.attemptNumber,
      status: submission.status,
      submittedAt: submission.submittedAt.toISOString(),
      evaluatedAt: released?.evaluatedAt?.toISOString() || null,
      score: released?.totalMarksAwarded ?? null,
      maxMarks: display.effectiveMaxMarks ?? released?.maxMarks ?? null,
      percentage: released?.percentage ?? null,
      questionCount: released?._count.questions || 0,
      legibilityWarning: Boolean(released?.legibilityWarning),
      uncertaintyFlag: Boolean(released?.uncertaintyFlag),
    }
  })

  return evaluations
}
