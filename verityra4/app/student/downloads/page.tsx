import { RegistrationStatus } from "@prisma/client"
import { requireStudent } from "@/lib/auth-guard"
import { prisma } from "@/lib/prisma"
import { normalizePrivateFileUrl } from "@/lib/supabase"
import { filterEligibleStudentRegistrations } from "@/lib/student-test-display"
import { canAccessModelAnswer } from "@/lib/test-access"
import { StudentDownloadsClient } from "@/components/student/downloads/student-downloads-client"
import type {
  StudentDownloadGroup,
  StudentDownloadResource,
} from "@/components/student/downloads/types"
import {
  DEMO_QUESTION_PAPERS,
  QuestionPaperItem,
} from "@/lib/mock-question-papers"

export const dynamic = "force-dynamic"

interface QuestionPaperDbRecord {
  id: string
  title: string
  description: string | null
  category: string
  subject: string | null
  year: number | null
  maxMarks: number
  durationMinutes: number | null
  fileUrl: string
  fileSizeBytes: number | null
  isPublished: boolean
  downloadsCount?: number | null
  createdAt?: Date | string | null
}

export default async function StudentDownloadsPage() {
  const user = await requireStudent("/student/downloads")
  let groups: StudentDownloadGroup[] = []
  let libraryPapers: QuestionPaperItem[] = []

  try {
    const questionPaperDelegate = (
      prisma as unknown as {
        questionPaper?: {
          findMany: (args: {
            where: { isPublished: boolean }
            orderBy: { createdAt: "desc" }
          }) => Promise<QuestionPaperDbRecord[]>
        }
      }
    ).questionPaper

    const [rawRegistrations, records, studentSubmissions] = await Promise.all([
      prisma.testRegistration.findMany({
        where: {
          userId: user.id,
          status: {
            in: [RegistrationStatus.ACTIVE, RegistrationStatus.COMPLETED],
          },
          OR: [{ payment: null }, { payment: { status: "COMPLETED" } }],
        },
        orderBy: { registeredAt: "desc" },
        select: {
          id: true,
          testId: true,
          testSeriesId: true,
          payment: {
            select: { status: true },
          },
          test: {
            select: {
              id: true,
              title: true,
              subject: true,
              price: true,
              isStandalone: true,
              testSeriesId: true,
              questionPaperUrl: true,
              answerSheetUrl: true,
              modelAnswerUrl: true,
              createdAt: true,
              testSeries: {
                select: {
                  id: true,
                  title: true,
                  _count: { select: { tests: true } },
                },
              },
            },
          },
          testSeries: {
            select: {
              id: true,
              title: true,
              papers: {
                orderBy: { title: "asc" },
                select: {
                  id: true,
                  title: true,
                  fileUrl: true,
                  modelAnswerUrl: true,
                  version: true,
                  createdAt: true,
                },
              },
              templates: {
                orderBy: { title: "asc" },
                select: {
                  id: true,
                  title: true,
                  description: true,
                  fileUrl: true,
                  version: true,
                  createdAt: true,
                },
              },
              tests: {
                where: { isPublished: true },
                orderBy: { order: "asc" },
                select: {
                  id: true,
                  title: true,
                  subject: true,
                  questionPaperUrl: true,
                  answerSheetUrl: true,
                  modelAnswerUrl: true,
                  createdAt: true,
                },
              },
            },
          },
        },
      }),
      questionPaperDelegate
        ? questionPaperDelegate
            .findMany({
              where: { isPublished: true },
              orderBy: { createdAt: "desc" },
            })
            .catch((err: unknown) => {
              console.error("[STUDENT DOWNLOADS QP QUERY ERROR]", err)
              return [] as QuestionPaperDbRecord[]
            })
        : Promise.resolve([] as QuestionPaperDbRecord[]),
      prisma.submission.findMany({
        where: { userId: user.id },
        select: { testId: true, testSeriesId: true },
      }),
    ])

    const registrations = filterEligibleStudentRegistrations(
      rawRegistrations.map((reg) => ({
        ...reg,
        hasCompletedPayment: reg.payment?.status === "COMPLETED",
      }))
    )

    const seenFileKeys = new Set<string>()
    const groupMap = new Map<string, StudentDownloadGroup>()

    const appendResource = (
      groupId: string,
      groupTitle: string,
      resource: StudentDownloadResource
    ) => {
      if (!resource.fileUrl) return
      const dedupeKey = `${groupId}:${resource.type}:${resource.fileUrl}`
      if (seenFileKeys.has(dedupeKey)) return
      seenFileKeys.add(dedupeKey)

      const existing = groupMap.get(groupId)
      if (existing) {
        existing.resources.push(resource)
      } else {
        groupMap.set(groupId, {
          testSeriesId: groupId,
          testTitle: groupTitle,
          resources: [resource],
        })
      }
    }

    for (const registration of registrations) {
      // 1. Direct Subject Test enrollment: NEVER expand sibling series papers
      if (registration.testId && registration.test) {
        const subjectTest = registration.test
        const groupId = subjectTest.id
        const parentTitle = subjectTest.testSeries?.title
        const groupTitle =
          parentTitle &&
          parentTitle.toLowerCase() !== subjectTest.title.toLowerCase()
            ? `${subjectTest.title} (${parentTitle})`
            : subjectTest.title

        if (subjectTest.questionPaperUrl) {
          appendResource(groupId, groupTitle, {
            id: `test-paper-${subjectTest.id}`,
            type: "paper",
            title: `${subjectTest.title} — Question Paper`,
            fileUrl: normalizePrivateFileUrl(subjectTest.questionPaperUrl) || "",
            version: 1,
            createdAt: subjectTest.createdAt.toISOString(),
          })
        }
        if (subjectTest.answerSheetUrl) {
          appendResource(groupId, groupTitle, {
            id: `test-template-${subjectTest.id}`,
            type: "template",
            title: `${subjectTest.title} — Margin Answer Sheet`,
            fileUrl: normalizePrivateFileUrl(subjectTest.answerSheetUrl) || "",
            version: 1,
            createdAt: subjectTest.createdAt.toISOString(),
          })
        }
        if (
          subjectTest.modelAnswerUrl &&
          canAccessModelAnswer({
            role: user.role,
            submissions: studentSubmissions,
            target: {
              testId: subjectTest.id,
              testSeriesId: subjectTest.testSeriesId,
              isSingleTestSeries:
                (subjectTest.testSeries?._count?.tests ?? 0) <= 1,
            },
          })
        ) {
          appendResource(groupId, groupTitle, {
            id: `test-model-${subjectTest.id}`,
            type: "model-answer",
            title: `${subjectTest.title} — Model Answer Sheet`,
            fileUrl: normalizePrivateFileUrl(subjectTest.modelAnswerUrl) || "",
            version: 1,
            createdAt: subjectTest.createdAt.toISOString(),
          })
        }
        continue
      }

      // 2. Full Test Series bundle enrollment (`!registration.testId`)
      if (!registration.testId && registration.testSeries) {
        const ts = registration.testSeries
        const groupId = registration.testSeriesId || ts.id
        const groupTitle = ts.title

        for (const paper of ts.papers) {
          appendResource(groupId, groupTitle, {
            id: paper.id,
            type: "paper",
            title: paper.title,
            fileUrl: normalizePrivateFileUrl(paper.fileUrl) || "",
            version: paper.version,
            createdAt: paper.createdAt.toISOString(),
          })
          if (
            paper.modelAnswerUrl &&
            canAccessModelAnswer({
              role: user.role,
              submissions: studentSubmissions,
              target: { testSeriesId: ts.id },
            })
          ) {
            appendResource(groupId, groupTitle, {
              id: `paper-model-${paper.id}`,
              type: "model-answer",
              title: `${paper.title} — Model Answer Sheet`,
              fileUrl: normalizePrivateFileUrl(paper.modelAnswerUrl) || "",
              version: paper.version,
              createdAt: paper.createdAt.toISOString(),
            })
          }
        }

        for (const template of ts.templates) {
          appendResource(groupId, groupTitle, {
            id: template.id,
            type: "template",
            title: template.title,
            description: template.description,
            fileUrl: normalizePrivateFileUrl(template.fileUrl) || "",
            version: template.version,
            createdAt: template.createdAt.toISOString(),
          })
        }

        for (const childTest of ts.tests || []) {
          if (childTest.questionPaperUrl) {
            appendResource(groupId, groupTitle, {
              id: `test-paper-${childTest.id}`,
              type: "paper",
              title: `${childTest.title} — Question Paper`,
              fileUrl: normalizePrivateFileUrl(childTest.questionPaperUrl) || "",
              version: 1,
              createdAt: childTest.createdAt.toISOString(),
            })
          }
          if (childTest.answerSheetUrl) {
            appendResource(groupId, groupTitle, {
              id: `test-template-${childTest.id}`,
              type: "template",
              title: `${childTest.title} — Margin Answer Sheet`,
              fileUrl: normalizePrivateFileUrl(childTest.answerSheetUrl) || "",
              version: 1,
              createdAt: childTest.createdAt.toISOString(),
            })
          }
          if (
            childTest.modelAnswerUrl &&
            canAccessModelAnswer({
              role: user.role,
              submissions: studentSubmissions,
              target: {
                testId: childTest.id,
                testSeriesId: ts.id,
                isSingleTestSeries: (ts.tests?.length ?? 0) <= 1,
              },
            })
          ) {
            appendResource(groupId, groupTitle, {
              id: `test-model-${childTest.id}`,
              type: "model-answer",
              title: `${childTest.title} — Model Answer Sheet`,
              fileUrl: normalizePrivateFileUrl(childTest.modelAnswerUrl) || "",
              version: 1,
              createdAt: childTest.createdAt.toISOString(),
            })
          }
        }
      }
    }

    groups = Array.from(groupMap.values()).filter(
      (group) => group.resources.length > 0
    )

    if (records && records.length > 0) {
      libraryPapers = records.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description ?? "",
        category: r.category as QuestionPaperItem["category"],
        subject: r.subject ?? "",
        year: r.year ?? new Date().getFullYear(),
        maxMarks: r.maxMarks,
        durationMinutes: r.durationMinutes ?? 180,
        fileUrl: r.fileUrl,
        fileSizeBytes: r.fileSizeBytes ?? 0,
        isPublished: r.isPublished,
        downloadsCount: r.downloadsCount || 0,
        createdAt: r.createdAt
          ? new Date(r.createdAt).toISOString()
          : new Date().toISOString(),
      }))
    }
  } catch (error) {
    console.error("[StudentDownloadsPage] Database query error:", error)
  }

  if (libraryPapers.length === 0) {
    libraryPapers = DEMO_QUESTION_PAPERS.filter((p) => p.isPublished)
  }

  if (libraryPapers.length > 0) {
    const libraryGroup: StudentDownloadGroup = {
      testSeriesId: "question-papers-library",
      testTitle: "Official Practice Question Papers Library",
      isQuestionPaperLibrary: true,
      resources: libraryPapers.map((qp) => ({
        id: qp.id,
        type: "question-paper" as const,
        title: qp.title,
        category: qp.category,
        maxMarks: qp.maxMarks,
        description: [
          qp.category,
          qp.subject || null,
          qp.year ? String(qp.year) : null,
          `${qp.maxMarks} Marks`,
          qp.durationMinutes ? `${qp.durationMinutes} Mins` : null,
        ]
          .filter(Boolean)
          .join(" / "),
        fileUrl: qp.fileUrl,
        version: 1,
        createdAt: qp.createdAt,
      })),
    }

    groups.push(libraryGroup)
  }

  return <StudentDownloadsClient groups={groups} />
}
