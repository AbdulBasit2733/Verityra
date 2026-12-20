"use client"
import { useState } from "react"
import Link from "next/link"
import {
  Plus,
  ArrowUpRight,
  IndianRupee,
  Users,
  Files,
  ClipboardCheck,
  Upload,
  Layers3,
} from "lucide-react"
import { money, title, type Overview } from "@/lib/admin/model"
export function Dashboard({ data }: { data: Overview }) {
  const [range, choose] = useState(data.range),
    [revenue, toggle] = useState(true)
  const series = revenue ? data.income : data.enrolments
  const max = Math.max(...series, 1)
  const values = series.map((n, i) => [
    series.length === 1 ? 320 : (i * 640) / (series.length - 1),
    190 - (174 * n) / max,
  ])
  const path = "M" + values.map((p) => p.join(",")).join(" L")
  const format = (n: number) => (revenue ? money(n) : n.toLocaleString("en-IN"))
  const [index, pick] = useState(series.length - 1)
  const active = Math.min(index, series.length - 1)
  const short = (i: number) =>
    new Date(data.dates[i]).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    })
  return (
    <>
      <div className="line between heading">
        <div>
          <h1>Overview</h1>
          <p>Track enrolments, revenue and assessment activity.</p>
        </div>
        <form className="line" action="/admin">
          <select
            name="range"
            aria-label="Period"
            value={range}
            onChange={(e) => {
              choose(e.target.value)
              if (e.target.value !== "custom")
                e.currentTarget.form?.requestSubmit()
            }}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="custom">Custom dates</option>
          </select>
          {range === "custom" && (
            <>
              <input
                required
                aria-label="Start date"
                name="start"
                type="date"
                defaultValue={data.start}
              />
              <input
                required
                aria-label="End date"
                name="end"
                type="date"
                defaultValue={data.end}
              />
              <button className="primary">Apply</button>
            </>
          )}
        </form>
      </div>
      <div className="kpis">
        {[IndianRupee, Users, Files, ClipboardCheck].map((Icon, i) => (
          <Link
            key={i}
            href={
              [
                "/admin/payments",
                "/admin/students",
                "/admin/tests?filter=Published",
                "/admin/submissions",
              ][i]
            }
            className="panel"
          >
            <div className="line between">
              <span className="tile">
                <Icon />
              </span>
              <ArrowUpRight />
            </div>
            <p>
              {
                [
                  "Net revenue",
                  "Registrations",
                  "Published tests",
                  "Open submissions",
                ][i]
              }
            </p>
            <strong>
              {i === 0
                ? money(data.counts[i])
                : data.counts[i].toLocaleString("en-IN")}
            </strong>
            <small>
              {i > 1
                ? "Current total"
                : data.previous[i]
                  ? Math.round(
                      (100 * (data.counts[i] - data.previous[i])) /
                        data.previous[i]
                    ) + "% vs previous period"
                  : "No previous activity"}
            </small>
          </Link>
        ))}
      </div>
      <div className="dashGrid">
        <section className="panel">
          <div className="line between">
            <h2>Activity</h2>
            <div className="segment">
              {["Revenue", "Registrations"].map((x, i) => (
                <button
                  key={x}
                  aria-pressed={revenue === (i === 0)}
                  onClick={() => toggle(i === 0)}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          <p aria-live="polite">
            {short(active)} · <b>{format(series[active])}</b>
          </p>
          <svg
            className="plot"
            viewBox="0 0 660 210"
            role="img"
            aria-label="Daily activity. Use the date slider below for each value."
          >
            <defs>
              <linearGradient id="fill" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".26" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g transform="translate(10 0)">
              {[16, 74, 132, 190].map((y) => (
                <path
                  key={y}
                  d={"M0 " + y + "h640"}
                  stroke="var(--border)"
                  strokeDasharray="5 5"
                />
              ))}
              <path d={path + " L640 190 H0Z"} fill="url(#fill)" />
              <path
                d={path}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <circle
                cx={values[active][0]}
                cy={values[active][1]}
                r="7"
                fill="currentColor"
              />
            </g>
          </svg>
          <input
            aria-label="Inspect date"
            type="range"
            min={0}
            max={series.length - 1}
            value={active}
            onChange={(e) => pick(+e.target.value)}
          />
          <div className="line between">
            <small>{short(0)}</small>
            <small>{short(series.length - 1)}</small>
          </div>
        </section>
        <section className="panel launch">
          <h2>Quick actions</h2>
          {[Layers3, Plus, Upload, ClipboardCheck].map((Icon, i) => (
            <Link
              key={i}
              className="line"
              href={
                "/admin/" +
                [
                  "test-series/new",
                  "tests/new",
                  "question-papers/new",
                  "submissions",
                ][i]
              }
            >
              <Icon />
              {
                [
                  "Create test series",
                  "Add subject test",
                  "Upload question paper",
                  "Review submissions",
                ][i]
              }
              <ArrowUpRight />
            </Link>
          ))}
        </section>
      </div>
      <div className="pair">
        {[data.queue, data.recent].map((rows, i) => (
          <section className="panel" key={i}>
            <div className="line between">
              <h2>{i ? "Recent payments" : "Review queue"}</h2>
              <Link href={i ? "/admin/payments" : "/admin/submissions"}>
                View all
              </Link>
            </div>
            {rows.map((r) => {
              const [name, label, state] = r.title.split(" · ")
              return (
                <Link
                  key={r.id}
                  className="line activity"
                  href={
                    i
                      ? "/admin/payments?q=" + encodeURIComponent(r.id)
                      : "/admin/submissions/" + r.id
                  }
                >
                  <div>
                    <b>{name}</b>
                    <small>{label}</small>
                  </div>
                  <span className="badge">{title(state || "")}</span>
                </Link>
              )
            })}
            {!rows.length && (
              <p>
                {i ? "No payments yet." : "No submissions awaiting review."}
              </p>
            )}
          </section>
        ))}
      </div>
    </>
  )
}
