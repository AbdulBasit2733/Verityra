import { getPersistedCurrentUser } from "@/lib/auth-guard"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { getStudentProfileAction } from "@/actions/auth-actions"
import { normalizePrivateFileUrl } from "@/lib/file-urls"
import { Portal, type PageName, type Item } from "./portal"

const stamp = (d: Date) =>
  d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
const testSelect = {
  title: true,
  subject: true,
  durationMinutes: true,
  questionPaperUrl: true,
  answerSheetUrl: true,
  isPublished: true,
}
export async function StudentPage({ page }: { page: PageName }) {
  const user = await getPersistedCurrentUser()
  if (!user || user.role !== "STUDENT") redirect("/unauthorized")
  const userId = user.id
  const tests: Item[] = [],
    scores: Item[] = [],
    orders: Item[] = [],
    downloads: Item[] = []
  if (["tests", "dashboard", "downloads"].includes(page)) {
    const regs = await prisma.testRegistration.findMany({
      where: { userId, status: { in: ["ACTIVE", "COMPLETED"] } },
      orderBy: { registeredAt: "desc" },
      select: {
        attemptsUsed: true,
        maxAttempts: true,
        status: true,
        test: { select: testSelect },
        testSeries: {
          select: {
            title: true,
            tests: { where: { isPublished: true }, select: testSelect },
          },
        },
      },
    })
    for (const reg of regs) {
      const papers = reg.test ? [reg.test] : reg.testSeries?.tests || []
      const title = reg.test?.title || reg.testSeries?.title
      if (!title) continue
      tests.push({
        title,
        meta:
          reg.attemptsUsed +
          " of " +
          Math.min(reg.maxAttempts, 3) +
          " attempts used",
        status:
          reg.status === "ACTIVE" &&
          reg.attemptsUsed < Math.min(reg.maxAttempts, 3)
            ? "Active"
            : "Completed",
        detail: papers
          .map((t) => t.subject + " · " + t.durationMinutes + " min")
          .join(", "),
      })
      for (const t of papers.filter((t) => t.isPublished)) {
        for (const [kind, raw] of [
          ["Question paper", t.questionPaperUrl],
          ["Answer sheet", t.answerSheetUrl],
        ] as const) {
          const url = normalizePrivateFileUrl(raw)
          if (
            url &&
            /^\/(?![\\/])/.test(url) &&
            !downloads.some((d) => d.url === url)
          )
            downloads.push({
              title: t.title,
              meta: t.subject,
              status: kind,
              url,
            })
        }
      }
    }
  }
  if (["evaluations", "dashboard"].includes(page)) {
    const records = await prisma.submission.findMany({
      where: { userId },
      orderBy: { submittedAt: "desc" },
      select: {
        status: true,
        submittedAt: true,
        attemptNumber: true,
        test: { select: { title: true } },
        testSeries: { select: { title: true, resultsPublished: true } },
        evaluation: {
          select: { maxMarks: true, totalMarksAwarded: true, status: true },
        },
      },
    })
    for (const r of records) {
      const e = r.evaluation
      const visible =
        r.testSeries.resultsPublished &&
        r.status === "COMPLETED" &&
        e &&
        ["COMPLETED", "APPROVED", "ADJUSTED"].includes(e.status)
      scores.push({
        title: r.test?.title || r.testSeries.title,
        meta: stamp(r.submittedAt) + " · Attempt " + r.attemptNumber,
        status: visible
          ? "Published"
          : r.status === "FAILED"
            ? "Failed"
            : "Awaiting result",
        detail:
          visible && e ? e.totalMarksAwarded + " / " + e.maxMarks : undefined,
        percent:
          visible && e && e.maxMarks > 0
            ? Math.round((e.totalMarksAwarded * 100) / e.maxMarks)
            : undefined,
      })
    }
  }
  if (page === "purchases") {
    const payments = await prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        amount: true,
        amountRefunded: true,
        currency: true,
        status: true,
        createdAt: true,
        testSeriesId: true,
        test: { select: { title: true } },
      },
    })
    const series = await prisma.testSeries.findMany({
      where: { id: { in: payments.map((p) => p.testSeriesId) } },
      select: { id: true, title: true },
    })
    for (const p of payments)
      orders.push({
        title:
          p.test?.title ||
          series.find((s) => s.id === p.testSeriesId)?.title ||
          "Test series",
        meta: stamp(p.createdAt),
        status: p.status,
        detail:
          new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: p.currency,
          }).format(p.amount / 100) +
          (p.amountRefunded ? " · Refunded ₹" + p.amountRefunded / 100 : ""),
      })
  }
  const profile =
    page === "profile" ? (await getStudentProfileAction()).data : undefined
  if (page === "profile" && !profile) throw Error("Profile unavailable")
  return (
    <Portal
      page={page}
      name={user.name || "Student"}
      tests={tests}
      scores={scores}
      orders={orders}
      downloads={downloads}
      profile={profile}
    />
  )
}
