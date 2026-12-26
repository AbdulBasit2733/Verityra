"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Plus } from "lucide-react"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { LineChart, Line, CartesianGrid, XAxis, YAxis } from "recharts"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { buttonVariants } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export interface DailyPoint {
  date: string // YYYY-MM-DD (UTC)
  revenue: number // rupees
  submissions: number
  registrations: number
  students: number
}
export interface Slice {
  label: string
  value: number
}
export interface AdminAnalytics {
  totals: {
    students: number
    registrations: number
    submissions: number
    publishedTests: number
    draftTests: number
    pendingReviews: number
    flaggedEvaluations: number
    revenue: number
    refunded: number
    avgScore: number
    failedJobs: number
  }
  daily: DailyPoint[] // 60 days, oldest → newest
  submissionStatus: Slice[]
  evaluationStatus: Slice[]
  paymentStatus: Slice[]
  attempts: Slice[]
  jobs: Slice[]
  scoreBuckets: Slice[]
  topTests: { title: string; registrations: number; submissions: number }[]
}

type MetricKey = "revenue" | "submissions" | "registrations" | "students"

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]
const fmtDay = (iso: string) =>
  `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`
const fmtNum = (n: number) =>
  new Intl.NumberFormat("en-IN").format(Math.round(n))
const fmtINR = (n: number) => `₹${fmtNum(n)}`
const fmtCompact = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n)
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const title = (s: string) =>
  s
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase())

function delta(cur: number, prev: number): number | null {
  if (prev === 0) return cur === 0 ? 0 : null
  return ((cur - prev) / prev) * 100
}

const STATUS_COLOR: Record<string, string> = {
  COMPLETED: "var(--chart-3)",
  APPROVED: "var(--chart-3)",
  ADJUSTED: "var(--chart-2)",
  PROCESSING: "var(--chart-1)",
  QUEUED: "var(--chart-2)",
  PENDING: "var(--chart-2)",
  AUTHORIZED: "var(--chart-2)",
  RETRYING: "var(--chart-4)",
  REVIEW_REQUIRED: "var(--chart-4)",
  PARTIALLY_REFUNDED: "var(--chart-4)",
  REFUND_PENDING: "var(--chart-4)",
  REFUNDED: "var(--chart-4)",
  FAILED: "var(--chart-5)",
}
const FALLBACK = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]
const colorFor = (label: string, i: number) =>
  STATUS_COLOR[label] ?? FALLBACK[i % FALLBACK.length]

/* ------------------------------------------------------------------ */
/* Primitives                                                         */
/* ------------------------------------------------------------------ */

function Panel({
  title: heading,
  subtitle,
  action,
  className,
  children,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        "rounded-md border border-border bg-card p-5 shadow-none sm:p-6",
        className
      )}
    >
      <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-heading text-base font-bold text-foreground">
            {heading}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  label: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-md border border-border bg-muted p-0.5"
    >
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-0 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors",
            o.value === value
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Empty({ text = "No data yet" }: { text?: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
      {text}
    </div>
  )
}

function Legend({
  items,
}: {
  items: { label: string; value: number; color: string }[]
}) {
  const total = sum(items.map((i) => i.value)) || 1
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li
          key={i.label}
          className="flex items-center justify-between gap-3 text-xs"
        >
          <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: i.color }}
            />
            <span className="truncate">{title(i.label)}</span>
          </span>
          <span className="shrink-0 font-semibold text-foreground">
            {fmtNum(i.value)}
            <span className="ml-1.5 font-normal text-muted-foreground">
              {Math.round((i.value / total) * 100)}%
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/* ------------------------------------------------------------------ */
/* Charts (dependency-free SVG)                                       */
/* ------------------------------------------------------------------ */

function Donut({
  items,
  centerLabel,
}: {
  items: { label: string; value: number; color: string }[]
  centerLabel: string
}) {
  const total = sum(items.map((i) => i.value))
  let acc = 0
  return (
    <div className="relative mx-auto h-44 w-44">
      <svg
        viewBox="0 0 36 36"
        className="h-full w-full -rotate-90"
        role="img"
        aria-label={centerLabel}
      >
        <circle
          cx="18"
          cy="18"
          r="15.9155"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="4"
        />
        {total > 0 &&
          items.map((i) => {
            const pct = (i.value / total) * 100
            const el = (
              <circle
                key={i.label}
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke={i.color}
                strokeWidth="4"
                strokeDasharray={`${Math.max(pct - 0.8, 0)} ${100 - Math.max(pct - 0.8, 0)}`}
                strokeDashoffset={-acc}
              />
            )
            acc += pct
            return el
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-2xl font-extrabold text-foreground">
          {fmtNum(total)}
        </span>
        <span className="text-[11px] text-muted-foreground">{centerLabel}</span>
      </div>
    </div>
  )
}

function Ring({
  value,
  color = "var(--chart-1)",
}: {
  value: number
  color?: string
}) {
  const v = Math.min(100, Math.max(0, value))
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-14 w-14 -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="18"
        cy="18"
        r="15.9155"
        fill="none"
        stroke="var(--muted)"
        strokeWidth="4"
      />
      <circle
        cx="18"
        cy="18"
        r="15.9155"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${v} ${100 - v}`}
      />
    </svg>
  )
}

function StackedBar({
  items,
}: {
  items: { label: string; value: number; color: string }[]
}) {
  const total = sum(items.map((i) => i.value))
  if (!total) return <Empty />
  return (
    <div
      className="flex h-3 w-full overflow-hidden rounded-full bg-muted"
      role="img"
      aria-label="Distribution"
    >
      {items.map((i) => (
        <div
          key={i.label}
          title={`${title(i.label)}: ${i.value}`}
          style={{ width: `${(i.value / total) * 100}%`, background: i.color }}
        />
      ))}
    </div>
  )
}

function HBars({
  items,
}: {
  items: { label: string; value: number; sub?: string; color?: string }[]
}) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <ul className="space-y-4">
      {items.map((i, idx) => (
        <li key={i.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-semibold text-foreground">
              {i.label}
            </span>
            <span className="shrink-0 text-muted-foreground">
              <strong className="text-foreground">{fmtNum(i.value)}</strong>
              {i.sub ? ` · ${i.sub}` : ""}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(i.value / max) * 100}%`,
                background: i.color ?? FALLBACK[idx % 5],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

function Histogram({ buckets }: { buckets: Slice[] }) {
  const max = Math.max(...buckets.map((b) => b.value), 1)
  const total = sum(buckets.map((b) => b.value))
  if (!total) return <Empty text="No graded answers yet" />
  return (
    <div>
      <div className="flex h-44 items-end gap-1.5">
        {buckets.map((b, i) => {
          const low = i < 4
          const mid = i >= 4 && i < 7
          return (
            <div
              key={b.label}
              className="group relative flex h-full flex-1 flex-col justify-end"
            >
              <span className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full rounded-md border border-border bg-popover px-2 py-1 text-[11px] font-semibold whitespace-nowrap shadow group-hover:block">
                {b.label}%: {b.value}
              </span>
              <div
                className="w-full rounded-t-md transition-opacity group-hover:opacity-80"
                style={{
                  height: `${Math.max((b.value / max) * 100, b.value ? 4 : 1)}%`,
                  background: low
                    ? "var(--chart-5)"
                    : mid
                      ? "var(--chart-4)"
                      : "var(--chart-3)",
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-1.5">
        {buckets.map((b) => (
          <span
            key={b.label}
            className="flex-1 text-center text-[10px] text-muted-foreground"
          >
            {b.label.split("–")[0]}
          </span>
        ))}
      </div>
      <p className="mt-3 text-center text-[11px] text-muted-foreground">
        Score % band · {fmtNum(total)} graded answers
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Trend metrics                                                          */
/* ------------------------------------------------------------------ */

const METRICS: Record<
  MetricKey,
  { label: string; color: string; format: (n: number) => string }
> = {
  revenue: { label: "Revenue", color: "var(--chart-3)", format: fmtINR },
  submissions: {
    label: "Submissions",
    color: "var(--chart-1)",
    format: fmtNum,
  },
  registrations: {
    label: "Enrollments",
    color: "var(--chart-2)",
    format: fmtNum,
  },
  students: {
    label: "New students",
    color: "var(--chart-4)",
    format: fmtNum,
  },
}

export function AdminOverviewClient({
  analytics: a,
  isDemo = false,
}: {
  analytics: AdminAnalytics
  isDemo?: boolean
}) {
  const [range, setRange] = React.useState<7 | 30>(30)
  const [metric, setMetric] = React.useState<MetricKey>("revenue")

  const cur = a.daily.slice(-range)
  const prev = a.daily.slice(-range * 2, -range)
  const col = (rows: DailyPoint[], k: MetricKey) => rows.map((r) => r[k])
  const labels = cur.map((r) => fmtDay(r.date))
  const m = METRICS[metric]

  const stat = (k: MetricKey) => ({
    now: sum(col(cur, k)),
    change: delta(sum(col(cur, k)), sum(col(prev, k))),
  })
  const subItems = a.submissionStatus.map((s, i) => ({
    ...s,
    color: colorFor(s.label, i),
  }))
  const evalItems = a.evaluationStatus.map((s, i) => ({
    ...s,
    color: colorFor(s.label, i),
  }))
  const payItems = a.paymentStatus.map((s, i) => ({
    ...s,
    color: colorFor(s.label, i),
  }))
  const jobItems = a.jobs.map((s, i) => ({ ...s, color: colorFor(s.label, i) }))

  const graded = sum(
    a.evaluationStatus
      .filter((e) => ["COMPLETED", "APPROVED", "ADJUSTED"].includes(e.label))
      .map((e) => e.value)
  )
  const evalTotal = sum(a.evaluationStatus.map((e) => e.value))
  const gradedRate = evalTotal ? Math.round((graded / evalTotal) * 100) : 0

  const queue = [
    ["Review required", a.totals.pendingReviews, "REVIEW_REQUIRED"],
    ["Low confidence", a.totals.flaggedEvaluations, "FLAGGED"],
    [
      "Processing",
      evalItems.find((x) => x.label === "PROCESSING")?.value ?? 0,
      "PROCESSING",
    ],
    ["Failed checks", a.totals.failedJobs, "FAILED"],
  ] as const
  return (
    <div data-motion="overview" className="space-y-4">
      <PageHeader title="Overview">
        <Segmented<7 | 30>
          label="Time range"
          value={range}
          onChange={setRange}
          options={[
            { value: 7, label: "7 days" },
            { value: 30, label: "30 days" },
          ]}
        />
        <Link
          data-slot="button"
          href="/admin/test-series/new"
          className={buttonVariants()}
        >
          <Plus />
          Create test series
        </Link>
      </PageHeader>
      {isDemo && (
        <p role="status" className="rounded-md bg-amber-50 p-3 text-amber-900">
          Database unavailable. Showing sample data.
        </p>
      )}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
        {(Object.keys(METRICS) as MetricKey[]).map((key) => {
          const { now, change } = stat(key)
          return (
            <div key={key} className="bg-card px-3 py-3 sm:px-4">
              <dt className="text-[13px] text-muted-foreground">
                {METRICS[key].label}
              </dt>
              <dd className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                <strong className="text-xl wrap-anywhere">
                  {METRICS[key].format(now)}
                </strong>
                <span
                  className="text-xs text-muted-foreground"
                  title={"Compared with previous " + range + " days"}
                >
                  {change === null
                    ? null
                    : (change > 0 ? "+" : "") + Math.round(change) + "%"}
                </span>
              </dd>
            </div>
          )
        })}
      </dl>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <Panel
          title={m.label + " trend"}
          subtitle={"Last " + range + " days compared with the previous period"}
          action={
            <select
              className="h-[var(--control-md)] rounded-md border bg-card px-2 text-sm"
              aria-label="Trend metric"
              value={metric}
              onChange={(e) => setMetric(e.target.value as MetricKey)}
            >
              {Object.entries(METRICS).map(([key, x]) => (
                <option key={key} value={key}>
                  {x.label}
                </option>
              ))}
            </select>
          }
        >
          <ChartContainer
            className="aspect-auto h-[200px] w-full"
            config={{
              current: { label: "Current", color: "var(--primary)" },
              previous: { label: "Previous", color: "var(--muted-foreground)" },
            }}
          >
            <LineChart
              accessibilityLayer
              data={cur.map((row, i) => ({
                day: labels[i],
                current: row[metric],
                previous: prev[i]?.[metric],
              }))}
              margin={{ right: 16, top: 8 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                width={42}
                tickFormatter={fmtCompact}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(v, k) => (
                      <span>
                        {k === "current" ? "Current" : "Previous"}{" "}
                        {m.format(Number(v))}
                      </span>
                    )}
                  />
                }
              />
              <Line
                dataKey="previous"
                stroke="var(--color-previous)"
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey="current"
                stroke="var(--color-current)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
        </Panel>
        <Panel
          title="Pending grading"
          subtitle="Across all submissions"
          action={
            <Link className="text-sm text-primary" href="/admin/submissions">
              View all
            </Link>
          }
        >
          <div className="divide-y">
            {queue.map(([label, count, status]) => (
              <Link
                key={status}
                href={"/admin/submissions?review=" + status}
                className="flex items-center gap-3 py-3.5 hover:text-primary"
              >
                {label}
                <strong
                  className={cn(
                    "ml-auto tabular-nums",
                    status === "REVIEW_REQUIRED" &&
                      count > 0 &&
                      "rounded bg-score-accent px-2 py-0.5 text-score-accent-foreground"
                  )}
                >
                  {fmtNum(count)}
                </strong>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </Panel>
      </div>
      <Tabs defaultValue="grading">
        <TabsList className="h-auto max-w-full flex-wrap">
          <TabsTrigger value="grading">Grading</TabsTrigger>
          <TabsTrigger value="scores">Scores</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>
        <TabsContent value="grading">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel title="Submission status" subtitle="All attempts, lifetime">
              {subItems.length ? (
                <div className="space-y-6">
                  <Donut items={subItems} centerLabel="submissions" />
                  <Legend items={subItems} />
                </div>
              ) : (
                <Empty />
              )}
            </Panel>
            <Panel title="Evaluation pipeline" subtitle="Checking status">
              <div className="mb-5 flex items-center gap-4">
                <div className="relative">
                  <Ring value={gradedRate} color="var(--chart-3)" />
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-foreground">
                    {gradedRate}%
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {fmtNum(graded)} graded
                  </p>
                  <p className="text-xs text-muted-foreground">
                    of {fmtNum(evalTotal)} evaluations
                  </p>
                </div>
              </div>
              <StackedBar items={evalItems} />
              <div className="mt-5">
                <Legend items={evalItems} />
              </div>
              {jobItems.length > 0 && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="mb-3 text-xs font-semibold text-muted-foreground">
                    Background jobs
                  </p>
                  <StackedBar items={jobItems} />
                  <div className="mt-4">
                    <Legend items={jobItems} />
                  </div>
                </div>
              )}
            </Panel>
          </div>
        </TabsContent>
        <TabsContent value="scores">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Panel
              title="Score distribution"
              subtitle="How candidates score across graded answers"
            >
              <Histogram buckets={a.scoreBuckets} />
            </Panel>
            <Panel
              title="Quality at a glance"
              subtitle="Average score and attempt usage"
            >
              <div className="flex items-center gap-4 pt-1">
                <div className="relative">
                  <Ring value={a.totals.avgScore} />
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-foreground">
                    {a.totals.avgScore}%
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Average score
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {a.totals.publishedTests} published · {a.totals.draftTests}{" "}
                    draft tests
                  </p>
                </div>
              </div>
              <p className="mt-6 mb-3 text-xs font-semibold text-muted-foreground">
                Attempts used
              </p>
              {a.attempts.length ? (
                <HBars
                  items={a.attempts.map((x, i) => ({
                    label: x.label,
                    value: x.value,
                    color: FALLBACK[i],
                  }))}
                />
              ) : (
                <Empty />
              )}
            </Panel>
            <Panel
              title="Top test series"
              subtitle="Ranked by enrollments"
              action={
                <Link
                  href="/admin/test-series"
                  className="inline-flex items-center text-xs font-semibold text-primary hover:underline dark:text-blue-400"
                >
                  Manage{" "}
                  <ArrowRight aria-hidden="true" className="ml-1 h-3.5 w-3.5" />
                </Link>
              }
            >
              {a.topTests.length ? (
                <HBars
                  items={a.topTests.map((t, i) => ({
                    label: t.title,
                    value: t.registrations,
                    sub: `${fmtNum(t.submissions)} submissions`,
                    color: FALLBACK[i % 5],
                  }))}
                />
              ) : (
                <Empty text="No test series yet" />
              )}
            </Panel>
          </div>
        </TabsContent>
        <TabsContent value="payments">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel
              title="Payments"
              subtitle={`${fmtINR(a.totals.refunded)} refunded to date`}
            >
              {payItems.length ? (
                <div className="space-y-6">
                  <Donut items={payItems} centerLabel="orders" />
                  <Legend items={payItems} />
                </div>
              ) : (
                <Empty />
              )}
            </Panel>
            <Panel title="Lifetime totals">
              {Object.entries({
                Revenue: fmtINR(a.totals.revenue),
                Students: a.totals.students,
                Enrollments: a.totals.registrations,
                Submissions: a.totals.submissions,
                "Published tests": a.totals.publishedTests,
                "Draft tests": a.totals.draftTests,
              }).map(([label, value]) => (
                <div key={label} className="flex justify-between border-b py-2">
                  {label}
                  <strong>{value}</strong>
                </div>
              ))}
            </Panel>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
