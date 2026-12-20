import { prisma as db } from "@/lib/prisma"
import { authorizeAdminPage } from "./access"
import { param, money, type Query, type Overview } from "./model"
const day = 86400000,
  offset = 19800000
const iso = (t: number) => new Date(t + offset).toISOString().slice(0, 10)
export function period(q: Query, now = Date.now()) {
  const today = Date.parse(iso(now)) - offset
  let range = param(q.range) || "30"
  let from = Date.parse(param(q.start)) - offset,
    to = Date.parse(param(q.end)) - offset
  if (
    range !== "custom" ||
    !Number.isFinite(from) ||
    !Number.isFinite(to) ||
    from > to ||
    to > today ||
    to - from >= 366 * day
  ) {
    range = range === "7" ? "7" : "30"
    to = today
    from = to - (Number(range) - 1) * day
  }
  return { range, from, to, days: 1 + Math.round((to - from) / day) }
}
export async function overview(q: Query): Promise<Overview> {
  await authorizeAdminPage()
  const { range, from, to, days } = period(q)
  const span = { gte: new Date(from - days * day), lt: new Date(to + day) }
  const [payments, regs, tests, pending, recent, queue] = await Promise.all([
    db.payment.findMany({
      where: {
        createdAt: span,
        status: { in: ["COMPLETED", "PARTIALLY_REFUNDED"] },
      },
      select: { amount: true, amountRefunded: true, createdAt: true },
    }),
    db.testRegistration.findMany({
      where: { registeredAt: span },
      select: { registeredAt: true },
    }),
    db.test.count({ where: { isPublished: true } }),
    db.submission.count({
      where: {
        status: { in: ["PENDING", "PROCESSING", "REVIEW_REQUIRED", "FAILED"] },
      },
    }),
    db.payment.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        razorpayOrderId: true,
        amount: true,
        user: { select: { name: true } },
        status: true,
      },
    }),
    db.submission.findMany({
      where: {
        status: { in: ["PENDING", "PROCESSING", "REVIEW_REQUIRED", "FAILED"] },
      },
      take: 5,
      orderBy: { submittedAt: "asc" },
      select: {
        id: true,
        user: { select: { name: true } },
        testSeries: { select: { title: true } },
        status: true,
      },
    }),
  ])
  const income = Array(days).fill(0) as number[],
    enrolments = [...income],
    previous = [0, 0]
  for (const p of payments) {
    const i = Math.floor((+p.createdAt - from) / day)
    const net = p.amount - p.amountRefunded
    if (i < 0) previous[0] += net
    else income[i] += net
  }
  for (const r of regs) {
    const i = Math.floor((+r.registeredAt - from) / day)
    if (i < 0) previous[1]++
    else enrolments[i]++
  }
  const total = (a: number[]) => a.reduce((v, n) => v + n, 0)
  return {
    range,
    start: iso(from),
    end: iso(to),
    dates: income.map((_, i) => iso(from + i * day)),
    income,
    enrolments,
    counts: [total(income), total(enrolments), tests, pending],
    previous,
    recent: recent.map((p) => ({
      id: p.razorpayOrderId,
      title: [p.user.name || "Student", money(p.amount), p.status].join(" · "),
    })),
    queue: queue.map((s) => ({
      id: s.id,
      title: [s.user.name || "Student", s.testSeries.title, s.status].join(
        " · "
      ),
    })),
  }
}
