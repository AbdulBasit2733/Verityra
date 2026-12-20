import { prisma as db } from "@/lib/prisma"
import {
  type PaymentStatus,
  type SubmissionStatus,
  type UserStatus,
  type TestSeriesStatus,
} from "@prisma/client"
import { normalizePrivateFileUrl } from "@/lib/file-urls"
import { authorizeAdminPage } from "./access"
import { pageSize, pageNumber, withinRefundWindow } from "./policy"
import {
  type Collection,
  type Query,
  type Listing,
  type Row,
  param,
  date,
  money,
  title,
  filters,
  href,
} from "./model"

export async function list(key: Collection, q: Query): Promise<Listing> {
  await authorizeAdminPage(href(key))
  const page = pageNumber(param(q.page)),
    query = param(q.q),
    filter = filters[key].find((x) => x === param(q.filter)) || "",
    sort = param(q.sort) === "oldest" ? "oldest" : "newest"
  const status = filter ? filter.toUpperCase().replaceAll(" ", "_") : undefined
  const args = {
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: {
      createdAt: sort === "oldest" ? ("asc" as const) : ("desc" as const),
    },
  }
  const text = { contains: query, mode: "insensitive" as const }
  const person = { OR: [{ name: text }, { email: text }] }
  const base = { page, query, filter, sort }
  const result = (total: number, rows: Row[]) => ({ ...base, total, rows })
  switch (key) {
    case "test-series": {
      const where = {
        OR: [{ title: text }, { standard: text }, { stream: text }],
        status: status as TestSeriesStatus | undefined,
      }
      const [count, rows] = await Promise.all([
        db.testSeries.count({ where }),
        db.testSeries.findMany({
          ...args,
          where,
          select: {
            id: true,
            title: true,
            standard: true,
            stream: true,
            price: true,
            bundlePrice: true,
            status: true,
            resultsPublished: true,
            _count: {
              select: { tests: true, registrations: true, submissions: true },
            },
          },
        }),
      ])
      return result(
        count,
        rows.map((x) => ({
          id: x.id,
          name: x.title,
          subtitle: [x.standard, x.stream].filter(Boolean).join(" · "),
          status: title(x.status),
          results: x.resultsPublished,
          linked: !!(
            x._count.registrations ||
            x._count.submissions ||
            x._count.tests
          ),
          cells: [
            String(x._count.tests),
            money(x.bundlePrice || x.price),
            x.resultsPublished ? "Released" : "Hidden",
          ],
        }))
      )
    }
    case "tests": {
      const where = {
        OR: [{ title: text }, { subject: text }],
        status: status as TestSeriesStatus | undefined,
      }
      const [count, rows] = await Promise.all([
        db.test.count({ where }),
        db.test.findMany({
          ...args,
          where,
          select: {
            id: true,
            title: true,
            subject: true,
            price: true,
            isStandalone: true,
            maxMarks: true,
            durationMinutes: true,
            status: true,
            _count: { select: { registrations: true, submissions: true } },
          },
        }),
      ])
      return result(
        count,
        rows.map((x) => ({
          id: x.id,
          name: x.title,
          subtitle: x.subject,
          status: title(x.status),
          linked: !!(x._count.registrations || x._count.submissions),
          cells: [
            x.durationMinutes + " min",
            String(x.maxMarks),
            x.isStandalone ? money(x.price) : "Bundle",
          ],
        }))
      )
    }
    case "question-papers": {
      const where = {
        OR: [{ title: text }, { category: text }, { subject: text }],
        isPublished: filter ? filter === "Published" : undefined,
      }
      const [count, rows] = await Promise.all([
        db.questionPaper.count({ where }),
        db.questionPaper.findMany({
          ...args,
          where,
          select: {
            id: true,
            title: true,
            category: true,
            subject: true,
            fileUrl: true,
            isPublished: true,
            maxMarks: true,
            year: true,
            durationMinutes: true,
          },
        }),
      ])
      return result(
        count,
        rows.map((x) => ({
          id: x.id,
          name: x.title,
          subtitle: x.category + " · " + x.subject,
          status: x.isPublished ? "Published" : "Draft",
          url: normalizePrivateFileUrl(x.fileUrl) || undefined,
          cells: [
            String(x.year || "—"),
            String(x.maxMarks),
            x.durationMinutes + " min",
          ],
        }))
      )
    }
    case "students": {
      const where = {
        ...person,
        role: "STUDENT" as const,
        status: status as UserStatus | undefined,
      }
      const [count, rows] = await Promise.all([
        db.user.count({ where }),
        db.user.findMany({
          ...args,
          where,
          select: {
            id: true,
            name: true,
            email: true,
            status: true,
            createdAt: true,
            _count: { select: { registrations: true, submissions: true } },
          },
        }),
      ])
      return result(
        count,
        rows.map((x) => ({
          id: x.id,
          name: x.name || "Student",
          subtitle: x.email || "",
          status: title(x.status),
          cells: [
            String(x._count.registrations),
            String(x._count.submissions),
            date(x.createdAt),
          ],
        }))
      )
    }
    case "payments": {
      const where = {
        OR: [
          { user: person },
          { razorpayOrderId: text },
          { razorpayPaymentId: text },
        ],
        status: status as PaymentStatus | undefined,
      }
      const [count, rows] = await Promise.all([
        db.payment.count({ where }),
        db.payment.findMany({
          ...args,
          where,
          select: {
            id: true,
            status: true,
            user: { select: { name: true, email: true } },
            razorpayOrderId: true,
            amount: true,
            amountRefunded: true,
            createdAt: true,
          },
        }),
      ])
      return result(
        count,
        rows.map((x) => ({
          id: x.id,
          name: x.user.name || "Student",
          subtitle: x.user.email || "",
          status: title(x.status),
          refundable:
            withinRefundWindow(x.createdAt.getTime()) &&
            ["COMPLETED", "PARTIALLY_REFUNDED"].includes(x.status) &&
            x.amountRefunded < x.amount,
          cells: [x.razorpayOrderId, money(x.amount), date(x.createdAt)],
          details: [
            "Already refunded " + money(x.amountRefunded),
            "Remaining " + money(x.amount - x.amountRefunded),
          ],
        }))
      )
    }
    case "submissions": {
      const where = {
        OR: [
          { user: person },
          { testSeries: { title: text } },
          { test: { title: text } },
        ],
        status: status as SubmissionStatus | undefined,
      }
      const [count, rows] = await Promise.all([
        db.submission.count({ where }),
        db.submission.findMany({
          where,
          ...args,
          select: {
            id: true,
            user: { select: { name: true, email: true } },
            status: true,
            test: { select: { title: true } },
            testSeries: { select: { title: true } },
            attemptNumber: true,
            submittedAt: true,
          },
        }),
      ])
      return result(
        count,
        rows.map((x) => ({
          id: x.id,
          name: x.user.name || "Student",
          subtitle: x.user.email || "",
          status: title(x.status),
          cells: [
            x.test?.title || x.testSeries.title,
            String(x.attemptNumber),
            date(x.submittedAt),
          ],
        }))
      )
    }
    default: {
      const where = {
        OR: [{ name: text }, { code: text }],
        isActive: filter ? filter === "Active" : undefined,
      }
      const options = { ...args, where }
      const [count, rows] =
        key === "standards"
          ? await Promise.all([
              db.standardMaster.count({ where }),
              db.standardMaster.findMany(options),
            ])
          : key === "boards"
            ? await Promise.all([
                db.boardMaster.count({ where }),
                db.boardMaster.findMany(options),
              ])
            : await Promise.all([
                db.subjectMaster.count({ where }),
                db.subjectMaster.findMany(options),
              ])
      return result(
        count,
        rows.map((x) => {
          const order = "order" in x ? Number(x.order) : undefined
          return {
            id: x.id,
            name: x.name,
            subtitle: x.description || "",
            code: x.code || "",
            order,
            status: x.isActive ? "Active" : "Inactive",
            cells: [
              x.code || "—",
              ...(order !== undefined ? [String(order)] : []),
            ],
          }
        })
      )
    }
  }
}
