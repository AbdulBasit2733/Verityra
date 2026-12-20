"use client"
import Link from "next/link"
import { useState } from "react"
import { Files, Clock3, ArrowRight, Search } from "lucide-react"
import { Art } from "../ui/art"
import {
  type Course,
  type Paper,
  type Standing,
  money,
  categories,
  artwork,
} from "@/lib/public-learning"
export type Query = Record<string, string | string[] | undefined>
export function Catalog({
  items = [],
  papers,
  ranks,
  home,
  preview,
  query = {},
}: {
  items?: Course[]
  papers?: Paper[]
  ranks?: Standing[]
  home?: boolean
  preview: boolean
  query?: Query
}) {
  const [state, set] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(query).flatMap(([key,v]) => typeof v === "string" && v ? [[key,v] as const] : [])
    )
  )
  const change = (k: string, v: string) => {
    const next = k ? { ...state, [k]: v } : {}
    if (!v) delete next[k]
    if (k === "mode") delete next.exam
    set(next)
    if (!home)
      history.replaceState(
        null,
        "",
        location.pathname + "?" + new URLSearchParams(next)
      )
  }
  const match = (s: string) =>
    s.toLowerCase().includes((state.q || "").trim().toLowerCase())
  const tab = ranks ? "mode" : "exam"
  const filtered = items.filter(
    (t) =>
      (!state.exam || [t.group, t.exam].includes(state.exam)) &&
      (!state.class ||
        t.grade === state.class ||
        (!t.grade &&
          ["NEET", "JEE"].includes(t.group) &&
          ["Class 11", "Class 12"].includes(state.class))) &&
      (!state.subject || [t.subject, ...t.topics].includes(state.subject)) &&
      (!state.price || state.price === (t.price ? "Paid" : "Free")) &&
      match([t.title, t.subject, t.exam, ...t.topics].join(" "))
  )
  const library = papers?.filter(
    (p) =>
      (!state.exam || state.exam === p.category) &&
      (!state.subject || p.subject === state.subject) &&
      match([p.title, p.category, p.subject, p.year].join(" "))
  )
  const board = ranks?.filter(
    (r) => r.subject === (state.mode === "Subject tests")
  )
  const results = board?.filter(
    (r) => (!state.exam || r.exam === state.exam) && match(r.name)
  )
  const count = results?.length ?? library?.length ?? filtered.length
  const select = (k: string, label: string, values: string[]) => (
    <select
      aria-label={label}
      value={state[k] || ""}
      onChange={(e) => change(k, e.target.value)}
    >
      <option value="">{label}</option>
      {Array.from(new Set([...values, state[k]].filter(Boolean))).map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  )
  const tabs = (
    <div className="tabs">
      {(ranks
        ? ["Test series", "Subject tests"]
        : ["All", "School", "Boards", "NEET", "JEE"]
      ).map((x, i) => (
        <button
          key={x}
          aria-pressed={i === 0 ? !state[tab] : state[tab] === x}
          onClick={() => change(tab, i ? x : "")}
        >
          {x}
        </button>
      ))}
    </div>
  )
  return (
    <section className={"collection " + (home ? "lav" : "")} id="series">
      {home ? (
        <>
          <div className="eyebrow">Featured test series</div>
          <div className="row spread">
            <h2>
              Find the right test series <em>for you.</em>
            </h2>
            {tabs}
          </div>
        </>
      ) : (
        <>
          <div className="tools row">
            <label className="row">
              <Search />
              <input
                aria-label="Search"
                type="search"
                placeholder={
                  ranks
                    ? "Search by student name"
                    : papers
                      ? "Search papers, subjects or year"
                      : "Search test series or subjects"
                }
                value={state.q || ""}
                onChange={(e) => change("q", e.target.value)}
              />
            </label>
            {board
              ? select(
                  "exam",
                  "All exams",
                  board.map((r) => r.exam)
                )
              : papers
                ? select(
                    "exam",
                    "All exams",
                    papers.map((p) => p.category)
                  )
                : select("class", "All classes", categories.slice(0, 5))}
            {!ranks &&
              select(
                "subject",
                "All subjects",
                papers
                  ? papers.map((p) => p.subject)
                  : items.map((t) => t.subject)
              )}
            {!ranks &&
              !papers &&
              select("price", "All prices", ["Free", "Paid"])}
            <button className="link" onClick={() => change("", "")}>
              Clear filters
            </button>
          </div>
          <div className="row spread toolbar">
            {!papers && tabs}
            <span role="status">
              {count} {ranks ? "rankings" : papers ? "papers" : "results"}
              {preview ? " · Sample data" : ""}
            </span>
          </div>
        </>
      )}
      {!count ? (
        <div className="empty">
          <h3>
            {Object.keys(state).length
              ? "No matching results"
              : "Nothing published yet"}
          </h3>
          <p>
            {Object.keys(state).length
              ? "Try another subject or clear your filters."
              : "Check back when new material is published."}
          </p>
        </div>
      ) : results ? (
        <div className="ranking">
          {results.map((r, i) => (
            <div className="rank row" key={i}>
              <b>{r.rank}</b>
              <strong>{r.name}</strong>
              <span>{r.exam}</span>
              <b>
                {r.score} / {r.max}
              </b>
            </div>
          ))}
        </div>
      ) : library ? (
        <div className="paperList">
          {library.map((p) => (
            <a className="row" key={p.id} href={"/question-papers/" + p.id}>
              <Art n={artwork(p.subject)} />
              <div>
                <small>
                  {p.category} {p.year}
                </small>
                <h3>{p.title}</h3>
              </div>
              <span>{p.maxMarks} marks</span>
              <span>{p.durationMinutes} min</span>
              <ArrowRight />
            </a>
          ))}
        </div>
      ) : (
        <div className="offers grid">
          {filtered.slice(0, home ? 3 : undefined).map((t) => (
            <article key={t.id}>
              <div className="cover">
                <Art n={t.art} />
                <span className="pill">{t.price ? "Paid" : "Free"}</span>
                <b>{t.exam}</b>
              </div>
              <div className="offerBody">
                <h3>{t.title}</h3>
                <p>{t.subject}</p>
                <div className="attributes row">
                  <span>
                    <Files />
                    {t.count} {t.count === 1 ? "test" : "tests"}
                  </span>
                  <span>
                    <Clock3 />
                    {t.minutes} min
                  </span>
                  {preview && "English"}
                </div>
                <div className="row spread">
                  <strong>{money(t.price)}</strong>
                  <a className="btn" href={"/tests/" + t.id}>
                    View Details <ArrowRight />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {home && (
        <div className="row spread note">
          <span>{preview ? "Sample catalogue and prices" : ""}</span>
          <Link href="/tests" className="link">
            View all test series <ArrowRight />
          </Link>
        </div>
      )}
    </section>
  )
}
