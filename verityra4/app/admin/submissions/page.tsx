import { prisma } from "@/lib/prisma"
import {
  AdminSubmissionRow,
  AdminSubmissionsClient,
} from "@/components/admin/submissions/admin-submissions-client"
import { normalizePrivateFileUrl } from "@/lib/supabase"
import { reconcileStaleEvaluationJobs } from "@/lib/queue/evaluation-queue"

export const dynamic = "force-dynamic"

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string
    limit?: string
    review?: string
    q?: string
  }>
}) {
  const params = await searchParams
  const limit = [10, 25, 50].includes(Number(params.limit))
    ? Number(params.limit)
    : 25
  let page = Math.max(1, Math.trunc(Number(params.page)) || 1)
  const review = String(params.review || "")
  const q = String(params.q || "")
    .trim()
    .slice(0, 120)
  const contains = { contains: q, mode: "insensitive" as const }
  const where: import("@prisma/client").Prisma.SubmissionWhereInput = {
    ...(review === "FLAGGED"
      ? { evaluation: { uncertaintyFlag: true } }
      : review === "FAILED"
        ? { evaluationJob: { status: "FAILED" as const } }
        : review === "PROCESSING" || review === "REVIEW_REQUIRED"
          ? { evaluation: { status: review } }
          : {}),
    ...(q
      ? {
          OR: [
            { user: { name: contains } },
            { user: { email: contains } },
            { testSeries: { title: contains } },
            { test: { title: contains } },
            { test: { subject: contains } },
            { registration: { test: { title: contains } } },
          ],
        }
      : {}),
  }
  let submissions
  let totalCount = 0

  try {
    await reconcileStaleEvaluationJobs(25)

    totalCount = await prisma.submission.count({ where })
    page = Math.min(page, Math.max(1, Math.ceil(totalCount / limit)))
    submissions = await prisma.submission.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { name: true, email: true } },
        testSeries: {
          select: {
            title: true,
            maxMarks: true,
            tests: {
              select: { id: true, title: true, subject: true, maxMarks: true },
            },
          },
        },
        test: {
          select: { id: true, title: true, subject: true, maxMarks: true },
        },
        registration: {
          select: {
            test: {
              select: { id: true, title: true, subject: true, maxMarks: true },
            },
          },
        },
        evaluation: {
          select: {
            status: true,
            totalMarksAwarded: true,
            maxMarks: true,
            uncertaintyFlag: true,
          },
        },
        evaluationJob: {
          select: {
            status: true,
            attempts: true,
            lastError: true,
          },
        },
      },
      orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
    })
  } catch {
    return (
      <p role="alert" className="rounded-lg border bg-white p-4">
        Unable to load submissions. Please refresh to try again.
      </p>
    )
  }
  const rows: AdminSubmissionRow[] = submissions.map((sub) => {
    const seriesTests = sub.testSeries?.tests || []
    const effectiveTest =
      sub.test ||
      sub.registration?.test ||
      (seriesTests.length === 1 ? seriesTests[0] : null)
    const configuredMaxMarks =
      effectiveTest?.maxMarks ?? sub.testSeries?.maxMarks ?? 100
    const subjectTestTitle = effectiveTest
      ? effectiveTest.subject &&
        !effectiveTest.title
          .toLowerCase()
          .startsWith(effectiveTest.subject.toLowerCase())
        ? `${effectiveTest.subject}: ${effectiveTest.title}`
        : effectiveTest.title
      : null
    const testSeriesTitle = sub.testSeries?.title || "Mock Examination"

    return {
      id: sub.id,
      candidateName: sub.user?.name || "Student",
      candidateEmail: sub.user?.email || "",
      testTitle: subjectTestTitle || testSeriesTitle,
      subjectTestTitle,
      testSeriesTitle,
      attemptNumber: sub.attemptNumber,
      status: sub.status,
      totalMarksAwarded: sub.evaluation
        ? sub.evaluation.totalMarksAwarded
        : null,
      maxMarks: configuredMaxMarks,
      evaluatedMaxMarks: sub.evaluation ? sub.evaluation.maxMarks : null,
      uncertaintyFlag: Boolean(sub.evaluation?.uncertaintyFlag),
      fileUrl: normalizePrivateFileUrl(sub.fileUrl),
      submittedAt: new Date(sub.submittedAt).toISOString(),
      aiEvaluationRuns: sub.aiEvaluationRuns || 0,
      jobStatus: sub.evaluationJob?.status || null,
      jobAttempts: sub.evaluationJob?.attempts ?? null,
      jobError: sub.evaluationJob?.lastError || null,
    }
  })

  return (
    <AdminSubmissionsClient
      submissions={rows}
      currentPage={page}
      totalCount={totalCount}
      q={q}
      review={review}
      key={JSON.stringify([page, limit, q, review])}
      pageSize={limit}
    />
  )
}
