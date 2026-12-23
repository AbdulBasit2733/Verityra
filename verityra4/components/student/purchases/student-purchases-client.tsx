"use client"

import * as React from "react"
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import Link from "next/link"
import { ArrowRight, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconActionButton } from "@/components/ui/icon-action-button"
import {
  DataTable,
  DataTableColumn,
  DataTableFilter,
} from "@/components/ui/data-table"
import { FormattedDate } from "@/components/ui/date-picker"
import { PageHeader } from "@/components/ui/page-header"
import { StudentMetrics } from "../shared/student-metrics"
import { toast } from "@/components/ui/sonner"

export interface StudentPurchaseRow {
  id: string
  testSeriesId: string
  testTitle: string
  amount: number
  amountRefunded: number
  currency: string
  status: string
  paymentMethod: string | null
  razorpayOrderId: string
  razorpayPaymentId: string | null
  createdAt: string
  hasAccess: boolean
}

function money(n: number, currency: string) {
  const fmt = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
  })
  return fmt.format(
    n / 10 ** (fmt.resolvedOptions().maximumFractionDigits ?? 2)
  )
}
function paymentLabel(status: string) {
  return status === "COMPLETED"
    ? "Paid"
    : status[0] + status.slice(1).toLowerCase().replaceAll("_", " ")
}
function statusClass(status: string) {
  if (status === "COMPLETED")
    return "border-chart-2/30 bg-chart-2/10 text-chart-2"
  if (status === "REFUNDED" || status === "FAILED")
    return "border-destructive/30 bg-destructive/10 text-destructive"
  return "border-score-accent/30 bg-score-accent/10 text-chart-4"
}

export function StudentPurchasesClient({
  purchases,
}: {
  purchases: StudentPurchaseRow[]
}) {
  const [payment, setPayment] = React.useState<StudentPurchaseRow | null>(null)
  const columns: DataTableColumn<StudentPurchaseRow>[] = React.useMemo(
    () => [
      {
        id: "testTitle",
        header: "Purchase",
        sortable: true,
        sortAccessor: (row) => row.testTitle,
        searchAccessor: (row) =>
          `${row.testTitle} ${row.razorpayOrderId} ${row.razorpayPaymentId || ""}`,
        cell: (row) => (
          <div className="space-y-1 whitespace-normal">
            <p className="font-semibold text-foreground">{row.testTitle}</p>
            <p className="text-xs text-muted-foreground">
              Order {row.razorpayOrderId}
            </p>
          </div>
        ),
      },
      {
        id: "amount",
        header: "Amount",
        sortable: true,
        sortAccessor: (row) => row.amount,
        cell: (row) => (
          <div className="space-y-1">
            <span className="font-semibold">
              {money(row.amount, row.currency)}
            </span>
            {row.amountRefunded > 0 && (
              <span className="block text-xs text-muted-foreground">
                Refunded {money(row.amountRefunded, row.currency)}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "status",
        header: "Payment status",
        sortable: true,
        sortAccessor: (row) => row.status,
        cell: (row) => (
          <Badge variant="outline" className={statusClass(row.status)}>
            {paymentLabel(row.status)}
          </Badge>
        ),
      },
      {
        id: "method",
        header: "Method",
        sortable: true,
        sortAccessor: (row) => row.paymentMethod || "—",
        cell: (row) => (
          <span className="text-sm text-muted-foreground capitalize">
            {row.paymentMethod || "—"}
          </span>
        ),
      },
      {
        id: "createdAt",
        header: "Date",
        sortable: true,
        sortAccessor: (row) => new Date(row.createdAt).getTime(),
        cell: (row) => <FormattedDate date={row.createdAt} includeTime />,
      },
      {
        id: "action",
        header: "Action",
        className: "text-right",
        headerClassName: "text-right",
        cell: (row) => (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setPayment(row)}>
              Details
            </Button>
            {row.hasAccess ? (
              <IconActionButton
                label="Open test access"
                render={<Link href={`/student/tests/${row.testSeriesId}`} />}
                nativeButton={false}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </IconActionButton>
            ) : (
              <IconActionButton
                label="View test"
                render={<Link href={`/tests/${row.testSeriesId}`} />}
                nativeButton={false}
                variant="outline"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </IconActionButton>
            )}
          </div>
        ),
      },
    ],
    []
  )

  const filters: DataTableFilter<StudentPurchaseRow>[] = React.useMemo(() => {
    const paymentMethods = Array.from(
      new Set(purchases.map((row) => row.paymentMethod || "UNKNOWN"))
    ).sort()
    return [
      {
        id: "status",
        label: "Payment Status",
        accessor: (row) => row.status,
        options: [
          "COMPLETED",
          "PENDING",
          "FAILED",
          "REFUND_PENDING",
          "REFUNDED",
        ].map((status) => ({
          label: status.replaceAll("_", " "),
          value: status,
        })),
      },
      {
        id: "method",
        label: "Payment Method",
        accessor: (row) => row.paymentMethod || "UNKNOWN",
        options: paymentMethods.map((method) => ({
          label: method.replaceAll("_", " "),
          value: method,
        })),
      },
    ]
  }, [purchases])

  const paid = purchases.filter((p) => p.status === "COMPLETED")
  const totals = new Map<string, number>()
  for (const row of paid)
    totals.set(row.currency, (totals.get(row.currency) || 0) + row.amount)
  return (
    <div className="space-y-4">
      <PageHeader title="Purchases" className="flex-row" />
      {purchases.length > 0 && (
        <StudentMetrics
          items={[
            [
              "Total paid",
              [...totals].map(([code, n]) => money(n, code)).join(" / ") ||
                money(0, purchases[0].currency),
            ],
            ["Paid orders", paid.length],
            ["Refunds", purchases.filter((r) => r.amountRefunded > 0).length],
          ]}
        />
      )}
      <DataTable
        renderListItem={(row) => (
          <article className="student-record">
            <div>
              <h3>{row.testTitle}</h3>
              <p>
                <FormattedDate date={row.createdAt} /> &middot;{" "}
                {row.hasAccess ? "Access available" : "No active access"}
              </p>
              {row.amountRefunded > 0 && (
                <p>Refunded {money(row.amountRefunded, row.currency)}</p>
              )}
            </div>
            <div className="student-outcome">
              <strong>{money(row.amount, row.currency)}</strong>
              <span>{paymentLabel(row.status)}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => setPayment(row)}>
              View details
            </Button>
          </article>
        )}
        compact
        dateAccessor={(row) => row.createdAt}
        data={purchases}
        columns={columns}
        keyExtractor={(row) => row.id}
        searchPlaceholder="Search orders"
        filters={filters}
        defaultSortColumn="createdAt"
        defaultSortDirection="desc"
        defaultPageSize={25}
        showSerialNumber={false}
        emptyTitle="No purchase records"
        emptyDescription="Completed and in-progress paid test purchases will appear here."
        emptyAction={
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/tests" />}
          >
            Explore tests
          </Button>
        }
      />
      <Sheet
        open={!!payment}
        onOpenChange={(open) => {
          if (!open) setPayment(null)
        }}
      >
        <SheetContent className="overflow-y-auto p-5">
          <SheetHeader>
            <SheetTitle>Transaction details</SheetTitle>
            <SheetDescription>{payment?.testTitle}</SheetDescription>
          </SheetHeader>
          {payment && (
            <dl className="divide-y">
              {Object.entries({
                Amount: money(payment.amount, payment.currency),
                Refunded: money(payment.amountRefunded, payment.currency),
                Date: new Date(payment.createdAt).toLocaleString("en-IN"),
                Method: payment.paymentMethod || "Unavailable",
                "Payment status": paymentLabel(payment.status),
                "Payment ID": payment.razorpayPaymentId || "Unavailable",
                "Order ID": payment.razorpayOrderId,
                Access: payment.hasAccess ? "Available" : "Unavailable",
              }).map(([key, value]) => (
                <div className="py-3" key={key}>
                  <dt className="text-xs text-muted-foreground">{key}</dt>
                  <dd className="flex flex-wrap items-center justify-between gap-2 wrap-anywhere">
                    {value}
                    {key.endsWith("ID") && value !== "Unavailable" && (
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={"Copy " + key}
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(value)
                            toast.success(key + " copied")
                          } catch {
                            toast.error(
                              "Select the reference and copy it manually."
                            )
                          }
                        }}
                      >
                        Copy
                      </Button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {payment?.testSeriesId && (
            <Button
              nativeButton={false}
              render={
                <Link
                  href={
                    (payment.hasAccess ? "/student/tests/" : "/tests/") +
                    payment.testSeriesId
                  }
                />
              }
            >
              {payment.hasAccess ? "Open test" : "View test details"}
            </Button>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
