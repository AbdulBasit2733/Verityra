import { redirect } from "next/navigation"
import { RegistrationStatus } from "@prisma/client"
import { requireStudent } from "@/lib/auth-guard"
import { prisma } from "@/lib/prisma"
import {
  StudentWorkspaceClient,
  WorkspaceChildSubjectTest,
  WorkspaceResourceItem,
  WorkspaceSubmissionItem,
} from "@/components/student/workspace/student-workspace-client"
import { normalizePrivateFileUrl } from "@/lib/supabase"
import { checkStudentTestAccess } from "@/lib/test-access"
import { compareQuestionNumbers } from "@/lib/ai/gemini-evaluator"

export const dynamic = "force-dynamic"

interface RawQuestionScore {
  id: string
  questionNumber: string
  maxMarks: number
  marksAwarded: number
  feedback?: string
  missingConcepts: string | null
  scoreBand?: string | null
  scoreExplanation?: string | null
  strengths?: string | null
  examinerExpectation?: string | null
  correctAnswer?: string | null
  handwritingFeedback?: string | null
  adminNotes?: string | null
  improvementAdvice?: string | null
  isLegible?: boolean | null
  isUncertain?: boolean | null
}

interface RawEvaluationRun {
  id: string
  runNumber: number
  trigger: string
  status: string
  totalMarksAwarded: number
  maxMarks: number
  generalFeedback?: string | null
  handwritingFeedback?: string | null
  legibilityWarning?: boolean | null
  uncertaintyFlag?: boolean | null
  questions: RawQuestionScore[]
}

interface RawSubmissionRecord {
  id: string
  attemptNumber: number
  status: string
  fileUrl: string | null
  submittedAt: Date | string
  evaluation?: {
    id: string
    totalMarksAwarded: number
    maxMarks: number
    percentage: number
    generalFeedback: string
    handwritingFeedback?: string | null
    adminNotes?: string | null
    legibilityWarning?: boolean | null
    uncertaintyFlag?: boolean | null
    questions: RawQuestionScore[]
  } | null
  evaluationRuns?: RawEvaluationRun[]
}

interface WorkspaceStateRegistration {
  id: string
  attemptsUsed: number
  maxAttempts: number
  submissions: RawSubmissionRecord[]
}

interface WorkspaceStateSeries {
  id: string
  title: string
  seriesTitle?: string | null
  subjectName?: string | null
  childSubjectTests?: WorkspaceChildSubjectTest[]
  submissionsBlockedReason?: string | null
  maxMarks: number
  durationMinutes: number
  studentInstructions?: string | null
  papers: WorkspaceResourceItem[]
  templates: WorkspaceResourceItem[]
  modelAnswers?: WorkspaceResourceItem[]
  hasLockedModelAnswer?: boolean
}

const SUBMISSION_SELECT = {
  id: true,
  attemptNumber: true,
  status: true,
  fileUrl: true,
  submittedAt: true,
  evaluation: {
    select: {
      id: true,
      totalMarksAwarded: true,
      maxMarks: true,
      percentage: true,
      generalFeedback: true,
      handwritingFeedback: true,
      adminNotes: true,
      legibilityWarning: true,
      uncertaintyFlag: true,
      questions: {
        orderBy: { questionNumber: "asc" as const },
        select: {
          id: true,
          questionNumber: true,
          maxMarks: true,
          marksAwarded: true,
          feedback: true,
          missingConcepts: true,
          scoreBand: true,
          scoreExplanation: true,
          strengths: true,
          examinerExpectation: true,
          correctAnswer: true,
          handwritingFeedback: true,
          adminNotes: true,
          improvementAdvice: true,
          isLegible: true,
          isUncertain: true,
        },
      },
    },
  },
  evaluationRuns: {
    orderBy: { runNumber: "asc" as const },
    select: {
      id: true,
      runNumber: true,
      trigger: true,
      status: true,
      totalMarksAwarded: true,
      maxMarks: true,
      generalFeedback: true,
      handwritingFeedback: true,
      legibilityWarning: true,
      uncertaintyFlag: true,
      questions: {
        orderBy: { questionNumber: "asc" as const },
        select: {
          id: true,
          questionNumber: true,
          maxMarks: true,
          marksAwarded: true,
          scoreBand: true,
          scoreExplanation: true,
          missingConcepts: true,
          strengths: true,
          examinerExpectation: true,
          correctAnswer: true,
          handwritingFeedback: true,
          improvementAdvice: true,
          isLegible: true,
          isUncertain: true,
        },
      },
    },
  },
}

export default async function StudentTestWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireStudent(`/student/tests/${id}`)

  let registration: WorkspaceStateRegistration | null = null
  let testSeries: WorkspaceStateSeries | null = null
  let redirectTarget: string | null = null

  try {
    // 1. Check if ID matches a single subject Test
    const subjectTest = await prisma.test.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        testSeries: {
          select: {
            id: true,
            title: true,
            studentInstructions: true,
            _count: { select: { tests: true } },
            papers: {
              select: { id: true, title: true, fileUrl: true, modelAnswerUrl: true },
            },
            templates: { select: { id: true, title: true, fileUrl: true } },
          },
        },
      },
    })

    if (subjectTest) {
      const hasAccess = await checkStudentTestAccess(user.id, subjectTest.id)
      if (!hasAccess) {
        redirectTarget = `/tests/${subjectTest.testSeriesId || subjectTest.id}`
      } else {
        const isSingleTestSeries =
          (subjectTest.testSeries?._count?.tests || 0) <= 1

        const matchingRegistrations = await prisma.testRegistration.findMany({
          where: {
            userId: user.id,
            status: {
              in: [RegistrationStatus.ACTIVE, RegistrationStatus.COMPLETED],
            },
            AND: [
              {
                OR: [
                  { payment: null },
                  { payment: { status: "COMPLETED" } },
                ],
              },
              {
                OR: [
                  { testId: subjectTest.id },
                  ...(subjectTest.testSeriesId
                    ? [{ testSeriesId: subjectTest.testSeriesId, testId: null }]
                    : []),
                ],
              },
            ],
          },
          select: {
            id: true,
            testId: true,
            testSeriesId: true,
            attemptsUsed: true,
            maxAttempts: true,
            submissions: {
              where: {
                OR: [
                  { testId: subjectTest.id },
                  ...(isSingleTestSeries && subjectTest.testSeriesId
                    ? [{ testId: null, testSeriesId: subjectTest.testSeriesId }]
                    : []),
                ],
              },
              select: SUBMISSION_SELECT,
              orderBy: { attemptNumber: "desc" },
            },
          },
        })

        const directReg = matchingRegistrations.find(
          (r) => r.testId === subjectTest.id
        )
        const bundleReg = matchingRegistrations.find(
          (r) => !r.testId && r.testSeriesId === subjectTest.testSeriesId
        )
        const mergedSubMap = new Map<string, RawSubmissionRecord>()
        for (const reg of matchingRegistrations) {
          for (const sub of reg.submissions || []) {
            mergedSubMap.set(sub.id, sub)
          }
        }
        const mergedSubmissions = Array.from(mergedSubMap.values()).sort(
          (a, b) =>
            b.attemptNumber - a.attemptNumber ||
            new Date(b.submittedAt).getTime() -
              new Date(a.submittedAt).getTime()
        )

        if (matchingRegistrations.length > 0) {
          registration = {
            id: directReg?.id || bundleReg?.id || matchingRegistrations[0].id,
            attemptsUsed: Math.max(
              directReg?.attemptsUsed ?? 0,
              mergedSubmissions.length
            ),
            maxAttempts:
              Math.max(
                directReg?.maxAttempts || 0,
                bundleReg?.maxAttempts || 0,
                subjectTest.maxAttempts || 0
              ) || 3,
            submissions: mergedSubmissions,
          }
        }

        const rawModelAnswers: WorkspaceResourceItem[] =
          subjectTest.modelAnswerUrl
            ? [
                {
                  id: `model-${subjectTest.id}`,
                  title: `${subjectTest.title} — Model Answer Sheet`,
                  fileUrl: subjectTest.modelAnswerUrl,
                },
              ]
            : (subjectTest.testSeries?.papers || [])
                .filter((p) => Boolean(p.modelAnswerUrl))
                .map((p) => ({
                  id: `model-paper-${p.id}`,
                  title: `${p.title} — Model Answer Sheet`,
                  fileUrl: p.modelAnswerUrl || "",
                }))
        const hasSubmitted = mergedSubmissions.length > 0

        testSeries = {
          id: subjectTest.id,
          title: subjectTest.title,
          seriesTitle:
            subjectTest.testSeries?.title &&
            subjectTest.testSeries.title.toLowerCase() !==
              subjectTest.title.toLowerCase()
              ? subjectTest.testSeries.title
              : null,
          subjectName: subjectTest.subject || null,
          childSubjectTests: [],
          submissionsBlockedReason: !subjectTest.testSeriesId
            ? "This standalone subject test is awaiting series assignment before answer sheets can be submitted."
            : null,
          maxMarks: subjectTest.maxMarks,
          durationMinutes: subjectTest.durationMinutes,
          studentInstructions:
            subjectTest.studentInstructions ||
            subjectTest.testSeries?.studentInstructions ||
            "1. Number all responses clearly inside the left margin.\n2. Scan all pages upright into a single clear PDF (max 10 MB) before uploading.",
          papers: subjectTest.questionPaperUrl
            ? [
                {
                  id: `paper-${subjectTest.id}`,
                  title: `${subjectTest.title} Question Paper`,
                  fileUrl: subjectTest.questionPaperUrl,
                },
              ]
            : subjectTest.testSeries?.papers || [],
          templates: subjectTest.answerSheetUrl
            ? [
                {
                  id: `template-${subjectTest.id}`,
                  title: "Prescribed Answer Sheet Template",
                  fileUrl: subjectTest.answerSheetUrl,
                },
              ]
            : subjectTest.testSeries?.templates || [],
          modelAnswers: hasSubmitted ? rawModelAnswers : [],
          hasLockedModelAnswer: !hasSubmitted && rawModelAnswers.length > 0,
        }
      }
    } else {
      // 2. Query for full TestSeries bundle registration (`testId: null`)
      const bundleRegistration = await prisma.testRegistration.findFirst({
        where: {
          userId: user.id,
          testId: null,
          status: {
            in: [RegistrationStatus.ACTIVE, RegistrationStatus.COMPLETED],
          },
          AND: [
            {
              OR: [{ payment: null }, { payment: { status: "COMPLETED" } }],
            },
            {
              OR: [{ testSeriesId: id }, { testSeries: { slug: id } }],
            },
          ],
        },
        select: {
          id: true,
          attemptsUsed: true,
          maxAttempts: true,
          testSeries: {
            select: {
              id: true,
              title: true,
              maxMarks: true,
              durationMinutes: true,
              studentInstructions: true,
              tests: {
                where: { isPublished: true },
                orderBy: { order: "asc" },
                select: {
                  id: true,
                  title: true,
                  subject: true,
                  maxMarks: true,
                  durationMinutes: true,
                  maxAttempts: true,
                  questionPaperUrl: true,
                  answerSheetUrl: true,
                  studentInstructions: true,
                },
              },
              papers: {
                select: {
                  id: true,
                  title: true,
                  fileUrl: true,
                },
              },
              templates: {
                select: {
                  id: true,
                  title: true,
                  fileUrl: true,
                },
              },
            },
          },
          submissions: {
            where: { testId: null },
            select: SUBMISSION_SELECT,
            orderBy: { attemptNumber: "desc" },
          },
        },
      })

      if (bundleRegistration?.testSeries) {
        const publishedTests = bundleRegistration.testSeries.tests || []
        if (publishedTests.length === 1) {
          // Redirect single-test series straight to the subject test workspace so lazy direct-registration attempts merge seamlessly
          redirectTarget = `/student/tests/${publishedTests[0].id}`
        } else if (publishedTests.length > 1) {
          const childIds = publishedTests.map((t) => t.id)
          const [childRegs, childSubs] = await Promise.all([
            prisma.testRegistration.findMany({
              where: {
                userId: user.id,
                testId: { in: childIds },
                status: {
                  in: [RegistrationStatus.ACTIVE, RegistrationStatus.COMPLETED],
                },
              },
              select: {
                testId: true,
                attemptsUsed: true,
                maxAttempts: true,
              },
            }),
            prisma.submission.findMany({
              where: {
                userId: user.id,
                testId: { in: childIds },
              },
              orderBy: { attemptNumber: "desc" },
              select: {
                testId: true,
                attemptNumber: true,
                status: true,
                evaluation: {
                  select: {
                    totalMarksAwarded: true,
                  },
                },
              },
            }),
          ])

          const regByTestId = new Map(
            childRegs
              .filter((r): r is typeof r & { testId: string } => Boolean(r.testId))
              .map((r) => [r.testId, r])
          )
          const subsByTestId = new Map<string, typeof childSubs>()
          for (const sub of childSubs) {
            if (!sub.testId) continue
            const bucket = subsByTestId.get(sub.testId) || []
            bucket.push(sub)
            subsByTestId.set(sub.testId, bucket)
          }

          registration = {
            id: bundleRegistration.id,
            attemptsUsed: bundleRegistration.attemptsUsed,
            maxAttempts: bundleRegistration.maxAttempts,
            submissions: bundleRegistration.submissions,
          }

          testSeries = {
            id: bundleRegistration.testSeries.id,
            title: bundleRegistration.testSeries.title,
            maxMarks: bundleRegistration.testSeries.maxMarks,
            durationMinutes: bundleRegistration.testSeries.durationMinutes,
            studentInstructions:
              bundleRegistration.testSeries.studentInstructions,
            papers: bundleRegistration.testSeries.papers,
            templates: bundleRegistration.testSeries.templates,
            seriesTitle:
              "Select any subject test below to download its question paper, upload your answer booklet, or review evaluated attempts.",
            subjectName: null,
            childSubjectTests: publishedTests.map((t) => {
              const direct = regByTestId.get(t.id)
              const subs = subsByTestId.get(t.id) || []
              const latestEval = subs.find((s) => s.evaluation != null)?.evaluation
              return {
                id: t.id,
                title: t.title,
                subject: t.subject,
                maxMarks: t.maxMarks,
                durationMinutes: t.durationMinutes,
                attemptsUsed: Math.max(direct?.attemptsUsed ?? 0, subs.length),
                maxAttempts:
                  Math.max(
                    direct?.maxAttempts || 0,
                    bundleRegistration.maxAttempts || 0,
                    t.maxAttempts || 0
                  ) || 3,
                latestMarksAwarded: latestEval?.totalMarksAwarded ?? null,
              }
            }),
          }
        } else {
          // 0 published subject tests (upcoming series)
          registration = {
            id: bundleRegistration.id,
            attemptsUsed: bundleRegistration.attemptsUsed,
            maxAttempts: bundleRegistration.maxAttempts,
            submissions: bundleRegistration.submissions,
          }
          testSeries = {
            id: bundleRegistration.testSeries.id,
            title: bundleRegistration.testSeries.title,
            maxMarks: bundleRegistration.testSeries.maxMarks,
            durationMinutes: bundleRegistration.testSeries.durationMinutes,
            studentInstructions:
              bundleRegistration.testSeries.studentInstructions,
            papers: bundleRegistration.testSeries.papers,
            templates: bundleRegistration.testSeries.templates,
            seriesTitle: null,
            subjectName: null,
            childSubjectTests: [],
            submissionsBlockedReason:
              "Subject tests for this series are being scheduled and will unlock automatically once published.",
          }
        }
      }
    }
  } catch (error) {
    console.error("[StudentTestWorkspacePage] Database query error:", error)
  }

  if (redirectTarget) {
    redirect(redirectTarget)
  }

  // Fallback demo mock if DB is offline
  if (!registration || !testSeries) {
    if (id.startsWith("demo-") || id.startsWith("cbse-") || id === "test-1") {
      testSeries = {
        id,
        title: "CBSE Class 10 Mathematics — Full Syllabus Board Mock",
        maxMarks: 80,
        durationMinutes: 180,
        studentInstructions: `1. Solve all 38 questions sequentially across Sections A to E.
2. Show complete step-by-step algebraic derivations and neat geometric constructions.
3. Scan all pages upright into a single clear PDF (max 10 MB) before uploading.`,
        papers: [
          {
            id: "paper-1",
            title: "CBSE Class 10 Mathematics Official Mock Paper (PDF)",
            fileUrl: "/api/files/download?file=papers/cbse-maths-paper.pdf",
          },
        ],
        templates: [
          {
            id: "tpl-1",
            title: "Prescribed Ruled Margin Answer Booklet (24 Pages)",
            fileUrl: "/api/files/download?file=templates/cbse-margin-sheet.pdf",
          },
        ],
      }

      registration = {
        id: "demo-reg-1",
        attemptsUsed: 1,
        maxAttempts: 3,
        submissions: [
          {
            id: "demo-sub-1",
            attemptNumber: 1,
            status: "COMPLETED",
            fileUrl:
              "/api/files/download?file=submissions/demo/sample-attempt.pdf",
            submittedAt: new Date("2026-03-15T10:30:00.000Z"),
            evaluation: {
              id: "eval-1",
              totalMarksAwarded: 68.5,
              maxMarks: 80,
              percentage: 85.6,
              generalFeedback:
                "Strong procedural accuracy across quadratic equations and coordinate geometry. Maintain explicit theorem citations in circle proofs for full step marks.",
              legibilityWarning: false,
              uncertaintyFlag: false,
              questions: [
                {
                  id: "q-1",
                  questionNumber: "Q21",
                  maxMarks: 2,
                  marksAwarded: 2,
                  feedback:
                    "Clean Euclid division steps and clearly boxed final value.",
                  missingConcepts: null,
                  isLegible: true,
                },
                {
                  id: "q-2",
                  questionNumber: "Q28",
                  maxMarks: 3,
                  marksAwarded: 2.5,
                  feedback:
                    "Accurate trigonometric identity transformation and substitution.",
                  missingConcepts:
                    "State the quadrant sign condition explicitly before taking square roots.",
                  isLegible: true,
                },
                {
                  id: "q-3",
                  questionNumber: "Q34",
                  maxMarks: 5,
                  marksAwarded: 4,
                  feedback:
                    "Neat surface-area diagram and correct frustum formula setup.",
                  missingConcepts:
                    "Include final unit (cm²) on the concluding answer line.",
                  isLegible: true,
                },
              ],
            },
          },
        ],
      }
    } else {
      redirect(`/tests/${id}`)
    }
  }

  const serializedSubmissions: WorkspaceSubmissionItem[] = (
    registration.submissions || []
  ).map((sub) => ({
    id: sub.id,
    attemptNumber: sub.attemptNumber,
    status: sub.status,
    fileUrl: sub.fileUrl ? normalizePrivateFileUrl(sub.fileUrl) : null,
    submittedAt: new Date(sub.submittedAt).toISOString(),
    evaluation: sub.evaluation
      ? {
          id: sub.evaluation.id,
          totalMarksAwarded: sub.evaluation.totalMarksAwarded,
          maxMarks: sub.evaluation.maxMarks,
          percentage: sub.evaluation.percentage,
          generalFeedback: sub.evaluation.generalFeedback,
          handwritingFeedback: sub.evaluation.handwritingFeedback || null,
          adminNotes: sub.evaluation.adminNotes || null,
          legibilityWarning: Boolean(sub.evaluation.legibilityWarning),
          uncertaintyFlag: Boolean(sub.evaluation.uncertaintyFlag),
          questions: [...(sub.evaluation.questions || [])]
            .sort((a, b) =>
              compareQuestionNumbers(a.questionNumber, b.questionNumber)
            )
            .map((q) => ({
              id: q.id,
              questionNumber: q.questionNumber,
              maxMarks: q.maxMarks,
              marksAwarded: q.marksAwarded,
              feedback: q.feedback || q.scoreExplanation || "",
              missingConcepts: q.missingConcepts || null,
              isLegible: q.isLegible !== false,
              isUncertain: Boolean(q.isUncertain),
              scoreBand: q.scoreBand || undefined,
              scoreExplanation: q.scoreExplanation || undefined,
              strengths: q.strengths || undefined,
              examinerExpectation: q.examinerExpectation || undefined,
              correctAnswer: q.correctAnswer || null,
              handwritingFeedback: q.handwritingFeedback || null,
              adminNotes: q.adminNotes || null,
              improvementAdvice: q.improvementAdvice || undefined,
            })),
        }
      : null,
    evaluationRuns: sub.evaluation
      ? (sub.evaluationRuns || []).map((run) => ({
          id: run.id,
          runNumber: run.runNumber,
          trigger: run.trigger,
          status: run.status,
          totalMarksAwarded: run.totalMarksAwarded,
          maxMarks: run.maxMarks,
          generalFeedback: run.generalFeedback || null,
          handwritingFeedback: run.handwritingFeedback || null,
          legibilityWarning: Boolean(run.legibilityWarning),
          uncertaintyFlag: Boolean(run.uncertaintyFlag),
          questions: [...(run.questions || [])]
            .sort((a, b) =>
              compareQuestionNumbers(a.questionNumber, b.questionNumber)
            )
            .map((q) => ({
              id: q.id,
              questionNumber: q.questionNumber,
              maxMarks: q.maxMarks,
              marksAwarded: q.marksAwarded,
              feedback: q.scoreExplanation || q.feedback || "",
              missingConcepts: q.missingConcepts || null,
              scoreBand: q.scoreBand || undefined,
              strengths: q.strengths || undefined,
              examinerExpectation: q.examinerExpectation || undefined,
              correctAnswer: q.correctAnswer || null,
              handwritingFeedback: q.handwritingFeedback || null,
              improvementAdvice: q.improvementAdvice || undefined,
              isLegible: q.isLegible !== false,
              isUncertain: Boolean(q.isUncertain),
            })),
        }))
      : [],
  }))

  // Note: Only studentInstructions are passed — privateEvaluationInstructions are never projected to student views.
  return (
    <StudentWorkspaceClient
      testSeriesId={testSeries.id}
      title={testSeries.title}
      seriesTitle={testSeries.seriesTitle || null}
      subjectName={testSeries.subjectName || null}
      childSubjectTests={testSeries.childSubjectTests || []}
      submissionsBlockedReason={testSeries.submissionsBlockedReason || null}
      maxMarks={testSeries.maxMarks || 100}
      durationMinutes={testSeries.durationMinutes || 180}
      studentInstructions={
        testSeries.studentInstructions ||
        "1. Number all responses clearly inside the left margin.\n2. Scan all pages upright into a single clear PDF before uploading."
      }
      attemptsUsed={registration.attemptsUsed}
      maxAttempts={registration.maxAttempts}
      papers={(testSeries.papers || []).map((p) => ({
        id: p.id,
        title: p.title,
        fileUrl: normalizePrivateFileUrl(p.fileUrl) || "",
      }))}
      templates={(testSeries.templates || []).map((t) => ({
        id: t.id,
        title: t.title,
        fileUrl: normalizePrivateFileUrl(t.fileUrl) || "",
      }))}
      modelAnswers={(testSeries.modelAnswers || []).map((m) => ({
        id: m.id,
        title: m.title,
        fileUrl: normalizePrivateFileUrl(m.fileUrl) || "",
      }))}
      hasLockedModelAnswer={Boolean(testSeries.hasLockedModelAnswer)}
      submissions={serializedSubmissions}
    />
  )
}
