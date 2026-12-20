"use server"
import { prisma } from "@/lib/prisma"
import { adminActionDenied } from "./access"
import { date, money, title } from "./model"
export async function studentRecord(id: string) {
  const denied = await adminActionDenied()
  if (denied) throw Error(denied.error)
  const row = await prisma.user.findFirst({
    where: { id, role: "STUDENT" },
    select: {
      profile: {
        select: {
          educationLevel: true,
          targetExam: true,
          institution: true,
          phoneNumber: true,
        },
      },
      registrations: {
        select: {
          test: { select: { title: true } },
          testSeries: { select: { title: true } },
          attemptsUsed: true,
          maxAttempts: true,
          status: true,
        },
      },
      payments: {
        orderBy: { createdAt: "desc" },
        select: {
          createdAt: true,
          status: true,
          amount: true,
          razorpayOrderId: true,
        },
      },
      submissions: {
        orderBy: { submittedAt: "desc" },
        select: {
          id: true,
          submittedAt: true,
          status: true,
          testSeries: { select: { title: true } },
        },
      },
    },
  })
  if (!row) throw Error("Student unavailable")
  return {
    profile: Object.values(row.profile || {})
      .filter(Boolean)
      .join(" · "),
    registrations: row.registrations.map(
      (r) =>
        (r.test?.title || r.testSeries?.title || "Test") +
        " · " +
        r.attemptsUsed +
        " of " +
        r.maxAttempts +
        " attempts ? " +
        title(r.status)
    ),
    payments: row.payments.map((p) => ({
      id: p.razorpayOrderId,
      text:
        date(p.createdAt) + " · " + money(p.amount) + " · " + title(p.status),
    })),
    submissions: row.submissions.map((s) => ({
      id: s.id,
      text:
        s.testSeries.title +
        " · " +
        date(s.submittedAt) +
        " · " +
        title(s.status),
    })),
  }
}
