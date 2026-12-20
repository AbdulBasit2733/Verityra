import { prisma as db } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { normalizePrivateFileUrl as file } from "@/lib/file-urls"
import { authorizeAdminPage } from "./access"
import {
  date,
  title,
  type EditorData,
  type Options,
  type Review,
} from "./model"
export async function editor(
  kind: string,
  id?: string
): Promise<{ item: EditorData; options: Options }> {
  await authorizeAdminPage("/admin/" + kind + "/" + (id || "new"))
  const names = { where: { isActive: true }, select: { name: true } }
  const select = { id: true, title: true }
  const [subjects, standards, boards, series, tests] = await Promise.all([
    db.subjectMaster.findMany(names),
    db.standardMaster.findMany({ ...names, orderBy: { order: "asc" } }),
    db.boardMaster.findMany(names),
    db.testSeries.findMany({
      where: { status: { not: "ARCHIVED" } },
      select,
      orderBy: { title: "asc" },
    }),
    kind === "test-series" && id
      ? db.test.findMany({
          where: { testSeriesId: null },
          select,
          orderBy: { title: "asc" },
        })
      : [],
  ])
  const options = {
    subjects: subjects.map((x) => x.name),
    boards: boards.map((x) => x.name),
    standards: standards.map((x) => x.name),
    series,
    tests,
  }
  if (!id) return { item: {}, options }
  const base = {
    id: true,
    title: true,
    description: true,
    maxMarks: true,
    maxAttempts: true,
    durationMinutes: true,
    price: true,
    studentInstructions: true,
    privateEvaluationInstructions: true,
    isPublished: true,
  } as const
  if (kind === "tests") {
    const t = await db.test.findUnique({
      where: { id },
      select: {
        ...base,
        subject: true,
        isStandalone: true,
        testSeriesId: true,
        questionPaperUrl: true,
        answerSheetUrl: true,
        modelAnswerUrl: true,
      },
    })
    if (!t) notFound()
    const { questionPaperUrl, modelAnswerUrl, answerSheetUrl, ...record } = t
    return {
      item: {
        ...record,
        files: {
          paperFile: file(questionPaperUrl),
          modelAnswerFile: file(modelAnswerUrl),
          answerSheetTemplateFile: file(answerSheetUrl),
        },
      },
      options,
    }
  }
  const s = await db.testSeries.findUnique({
    where: { id },
    select: {
      ...base,
      academicYear: true,
      standard: true,
      stream: true,
      bundlePrice: true,
      startDate: true,
      endDate: true,
      type: true,
      tests: { select },
    },
  })
  if (!s) notFound()
  const { startDate, endDate, tests: assigned, ...record } = s
  return {
    item: {
      ...record,
      assigned,
      startDate: startDate?.toISOString().slice(0, 10),
      endDate: endDate?.toISOString().slice(0, 10),
    },
    options,
  }
}
export async function review(id: string): Promise<Review> {
  await authorizeAdminPage("/admin/submissions/" + id)
  const s = await db.submission.findUnique({
    where: { id },
    select: {
      user: { select: { name: true } },
      testSeries: { select: { title: true, maxMarks: true } },
      test: { select: { title: true } },
      attemptNumber: true,
      status: true,
      fileUrl: true,
      evaluation: {
        select: {
          adminNotes: true,
          maxMarks: true,
          updatedAt: true,
          questions: {
            orderBy: { questionNumber: "asc" },
            select: {
              id: true,
              questionNumber: true,
              maxMarks: true,
              marksAwarded: true,
              feedback: true,
              adminNotes: true,
            },
          },
        },
      },
      evaluationRuns: {
        orderBy: { runNumber: "desc" },
        select: { runNumber: true, status: true, createdAt: true },
      },
    },
  })
  if (!s) notFound()
  const e = s.evaluation
  return {
    id,
    name: s.user.name || "Student",
    test: s.test?.title || s.testSeries.title,
    attempt: s.attemptNumber,
    status: title(s.status),
    url: file(s.fileUrl) || "",
    max: e?.maxMarks ?? s.testSeries.maxMarks,
    notes: e?.adminNotes || "",
    version: e?.updatedAt.toISOString() || "",
    questions:
      e?.questions.map((q) => ({
        ...q,
        questionNumber: String(q.questionNumber),
        feedback: q.feedback || "",
      })) || [],
    history: s.evaluationRuns.map(
      (r) =>
        "Run " +
        r.runNumber +
        " · " +
        title(r.status) +
        " · " +
        date(r.createdAt)
    ),
  }
}
