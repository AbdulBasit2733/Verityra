"use client"
import { useId, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileText,
  Files,
  Library,
  Target,
} from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { buttonVariants } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { cn } from "@/lib/utils"
import { EvaluationStatusBadge } from "../evaluations/evaluation-status-badge"
import type { StudentEvaluationRow } from "../evaluations/types"
import type { RegisteredTestRow } from "../tests/student-registered-tests-client"
import {
  studentProgress,
  scoreHistory,
  testDestination,
} from "@/lib/student-progress"
import { StudyIllustration } from "./study-illustration"

const subscribe = () => () => {}
function recentReviews() {
  try {
    return sessionStorage.getItem("izone-reviewed") || ""
  } catch {
    return ""
  }
}
const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
})
const date = (value: string | number) => shortDate.format(new Date(value))
const linkStyle =
  "inline-flex min-h-9 items-center gap-1 text-[13px] font-semibold text-primary hover:underline max-md:min-h-11"

function PanelTitle({ title, href }: { title: string; href: string }) {
  return (
    <header className="flex items-center justify-between gap-2">
      <h2>{title}</h2>
      <Link
        href={href}
        className={linkStyle}
        aria-label={"View all " + title.toLowerCase()}
      >
        View all <ArrowRight className="size-4" />
      </Link>
    </header>
  )
}

function Performance({
  results,
  asOf,
}: {
  results: StudentEvaluationRow[]
  asOf: number
}) {
  const [range, setRange] = useState(30)
  const id = useId()
  const { points, bySubject } = scoreHistory(results, asOf, range)
  const last = points.at(-1)
  return (
    <section className="student-panel">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2>Performance</h2>
        <div
          role="group"
          aria-label="Score range"
          className="inline-flex gap-1 rounded-md bg-muted p-1"
        >
          {([7, 30, 0] as const).map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={range === days}
              onClick={() => setRange(days)}
              className="min-h-11 rounded px-3 text-xs font-semibold text-muted-foreground hover:text-primary active:bg-secondary aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm md:min-h-8"
            >
              {days ? days + " days" : "All time"}
            </button>
          ))}
        </div>
      </header>
      {!last ? (
        <div className="flex flex-wrap items-center gap-3 py-6">
          <p className="text-muted-foreground">
            No graded papers in this period.
          </p>
          <button className={linkStyle} onClick={() => setRange(0)}>
            Show all time
          </button>
        </div>
      ) : (
        <div
          className={cn(
            "mt-3 grid gap-4",
            bySubject.length &&
              "lg:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]"
          )}
        >
          <div>
            <div className="mb-2 flex items-baseline gap-2">
              <h3 className="text-sm font-semibold">Score trend</h3>
              <span className="text-xs text-muted-foreground">
                {points.length} {points.length === 1 ? "attempt" : "attempts"}
              </span>
            </div>
            {points.length === 1 ? (
              <div className="flex min-h-32 flex-col justify-center gap-1 rounded-md bg-muted px-4">
                <strong className="text-xl text-primary">{last.score}%</strong>
                <p>
                  {last.title} &middot; {date(last.time)}
                </p>
                <p className="text-xs text-muted-foreground">
                  A second graded paper will show how your score changed.
                </p>
              </div>
            ) : (
              <>
                <ChartContainer
                  className="aspect-auto h-44 w-full"
                  config={{
                    score: { label: "Score", color: "var(--primary)" },
                  }}
                >
                  <AreaChart
                    accessibilityLayer
                    data={points}
                    margin={{ top: 8, right: 20, bottom: 0, left: 0 }}
                  >
                    <defs>
                      <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="var(--primary)"
                          stopOpacity=".19"
                        />
                        <stop
                          offset="100%"
                          stopColor="var(--primary)"
                          stopOpacity=".01"
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="4 4" />
                    <XAxis
                      dataKey="time"
                      tickFormatter={date}
                      minTickGap={24}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={9}
                    />
                    <YAxis
                      domain={[0, 100]}
                      width={40}
                      ticks={[0, 25, 50, 75, 100]}
                      unit="%"
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip
                      content={({ active, payload }) => {
                        const p = payload?.[0]?.payload as
                          typeof last | undefined
                        return active && p ? (
                          <div className="max-w-48 rounded-md border bg-card p-2 text-xs shadow-sm">
                            <strong>{p.title}</strong>
                            <p>
                              {date(p.time)} &middot; {p.score}%
                            </p>
                          </div>
                        ) : null
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="var(--color-score)"
                      strokeWidth={2.5}
                      fill={`url(#${id})`}
                      dot={
                        points.length <= 20
                          ? { r: 3, strokeWidth: 2, fill: "var(--card)" }
                          : false
                      }
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ChartContainer>
                <ol className="sr-only">
                  {points.map((p) => (
                    <li key={p.id}>
                      {p.title} {date(p.time)} {p.score}%
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
          {bySubject.length > 0 && (
            <div className="border-t pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <h3 className="mb-3 text-sm font-semibold">Subject averages</h3>
              <ul className="max-h-44 space-y-3 overflow-auto pr-1">
                {bySubject.map((s) => (
                  <li key={s.name}>
                    <div className="mb-1 flex items-baseline gap-2 text-[13px]">
                      <span>{s.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {s.count} {s.count === 1 ? "attempt" : "attempts"}
                      </span>
                      <strong className="ml-auto tabular-nums">
                        {s.average}%
                      </strong>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ transform: "scaleX(" + s.average / 100 + ")" }}
                        data-motion="score"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

function MyTests({ tests }: { tests: RegisteredTestRow[] }) {
  return (
    <section className="student-panel">
      <PanelTitle title="My tests" href="/student/tests" />
      {tests.length ? (
        <ul className="divide-y">
          {tests.slice(0, 5).map((t) => {
            const { state } = testDestination(t)
            const left = Math.max(0, t.maxAttempts - t.attemptsUsed)
            return (
              <li key={t.id}>
                <Link className="study-row" href={testDestination(t).href}>
                  <span className="min-w-0 flex-1">
                    <strong>{t.testTitle}</strong>
                    <small>
                      {[
                        t.subject || t.seriesTitle,
                        t.durationMinutes > 0 ? t.durationMinutes + " min" : "",
                      ]
                        .filter(Boolean)
                        .join(" \u00b7 ")}
                    </small>
                  </span>
                  <span className="max-w-[38%] text-right text-xs text-muted-foreground">
                    {state !== "Available"
                      ? state
                      : left === 1
                        ? "1 attempt left"
                        : left + " attempts left"}
                  </span>
                  <ChevronRight />
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="py-4 text-muted-foreground">
          Enrol in a test to access your papers here.
        </p>
      )}
    </section>
  )
}

function RecentResults({ results }: { results: StudentEvaluationRow[] }) {
  return (
    <section className="student-panel">
      <PanelTitle title="Recent submissions" href="/student/evaluations" />
      <ul className="divide-y">
        {results.slice(0, 5).map((r) => (
          <li key={r.submissionId}>
            <Link
              className="study-row"
              href={"/student/evaluations/" + r.submissionId}
            >
              <span className="min-w-0 flex-1">
                <strong>{r.testTitle}</strong>
                <small>
                  {date(r.submittedAt)} &middot; Attempt {r.attemptNumber}
                </small>
              </span>
              {r.status === "COMPLETED" && r.percentage !== null ? (
                <strong className="text-sm text-primary tabular-nums">
                  {Math.round(r.percentage)}%
                </strong>
              ) : (
                <EvaluationStatusBadge
                  status={r.status === "REVIEW_REQUIRED" ? "PENDING" : r.status}
                />
              )}
              <ChevronRight />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function StudyLinks() {
  return (
    <section className="student-panel">
      <h2 className="py-1.5">Study resources</h2>
      <ul className="divide-y">
        {(
          [
            [
              Library,
              "Explore test series",
              "Browse by class, subject or exam",
              "/tests",
            ],
            [
              FileText,
              "Question papers",
              "Practise with past exam papers",
              "/question-papers",
            ],
            [
              Download,
              "Downloads",
              "Find your papers and answer sheets",
              "/student/downloads",
            ],
          ] as const
        ).map(([Icon, title, detail, href]) => (
          <li key={href}>
            <Link href={href} className="study-row">
              <Icon />
              <span className="flex-1">
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <ArrowRight />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function StudentDashboardClient({
  tests,
  results,
  firstName,
  asOf,
}: {
  tests: RegisteredTestRow[]
  results: StudentEvaluationRow[]
  firstName?: string
  asOf: number
}) {
  const reviewed = useSyncExternalStore(subscribe, recentReviews, () => "")
  const { graded, average, action } = studentProgress(
    tests,
    results,
    reviewed.split(",")
  )
  const started = tests.length > 0 || results.length > 0
  const metrics = [
    [
      BookOpen,
      "My tests",
      tests.filter((t) => !t.isPendingCatalogContainer).length,
    ],
    [Files, "Submitted", results.length],
    [ClipboardCheck, "Evaluated", graded],
    [Target, "Average score", average === null ? "\u2014" : average + "%"],
  ] as const
  return (
    <div data-motion="dashboard" className="space-y-4">
      <PageHeader title="Dashboard" className="flex-row">
        <Link
          data-slot="button"
          className={buttonVariants({ variant: "outline", size: "sm" })}
          href="/tests"
        >
          Explore tests
        </Link>
      </PageHeader>
      <section className="relative isolate overflow-hidden rounded-lg bg-foreground px-5 py-5 text-card sm:px-7">
        <StudyIllustration />
        <div className="relative sm:w-[55%]">
          <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-score-accent">
            <span className="h-0.5 w-5 bg-current" />
            {started ? "Up next" : "Welcome"}
            {firstName ? (started ? " for " : ", ") + firstName : ""}
          </p>
          <h2 className="text-xl! leading-7! font-bold!">{action.title}</h2>
          <p className="mt-1 text-[13px] text-secondary">{action.detail}</p>
          <Link
            data-slot="button"
            className={cn(
              buttonVariants({ size: "sm" }),
              "mt-3 bg-score-accent text-score-accent-foreground hover:bg-score-accent/90 focus-visible:ring-white"
            )}
            href={action.href}
          >
            {action.label}
            <ArrowRight />
          </Link>
        </div>
      </section>
      {started && (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
          {metrics.map(([Icon, label, value]) => (
            <div
              key={label}
              className="relative bg-card px-4 py-3 hover:bg-secondary/50"
            >
              <dt className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
                <Icon aria-hidden className="size-4 shrink-0 text-primary" />
                <Link
                  className="after:absolute after:inset-0"
                  href={
                    label === "My tests"
                      ? "/student/tests"
                      : "/student/evaluations"
                  }
                >
                  {label}
                </Link>
              </dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {graded > 0 && <Performance results={results} asOf={asOf} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {tests.length ? <MyTests tests={tests} /> : <StudyLinks />}
        {results.length ? (
          <RecentResults results={results} />
        ) : tests.length ? (
          <StudyLinks />
        ) : (
          <section className="student-panel">
            <h2 className="flex items-center gap-2 py-1.5">
              <ChartNoAxesCombined className="size-4 text-primary" />
              Your first test
            </h2>
            <ol className="divide-y">
              {[
                [
                  "Choose a paper",
                  "Check the duration and marks before you begin.",
                ],
                [
                  "Write and upload your answers",
                  "Make sure every page is readable and in order.",
                ],
                [
                  "Review your result",
                  "See marks and feedback for each question once graded.",
                ],
              ].map(([title, description], i) => (
                <li key={title} className="flex gap-3 py-3 text-[13px]">
                  <span className="shrink-0 font-bold text-primary tabular-nums">
                    0{i + 1}
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <p className="text-xs leading-5 text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </div>
  )
}
