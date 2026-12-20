"use client"
import { useState } from "react"
import { signOut } from "next-auth/react"
import Link from "next/link"
import {
  LayoutDashboard,
  ClipboardList,
  ChartNoAxesCombined,
  Download,
  Receipt,
  UserRound,
  LogOut,
  Search,
  ArrowRight,
} from "lucide-react"
import { PublicShell } from "../common/public-shell"
import { Art } from "../ui/art"
import { updateStudentProfileAction } from "@/actions/auth-actions"

const pages = {
  dashboard: "Dashboard",
  tests: "My tests",
  evaluations: "Evaluations",
  downloads: "Downloads",
  purchases: "Purchases",
  profile: "My profile",
}
const symbols = [
  LayoutDashboard,
  ClipboardList,
  ChartNoAxesCombined,
  Download,
  Receipt,
  UserRound,
]
export type PageName = keyof typeof pages
export type Item = {
  title: string
  meta: string
  status: string
  detail?: string
  percent?: number
  url?: string
}
type Profile = {
  name: string
  email: string
  educationLevel: string
  targetExam: string
  phoneNumber: string
  institution: string
  bio: string
}
function ProfileForm({ profile, demo }: { profile: Profile; demo: boolean }) {
  const [note, set] = useState(""),
    [busy, pending] = useState(false)
  return (
    <form
      className="sheet fields profileFields"
      onSubmit={async (e) => {
        e.preventDefault()
        if (demo) {
          set("Sample profile. Changes are not saved.")
          return
        }
        pending(true)
        const fields = Object.fromEntries(new FormData(e.currentTarget))
        try {
          const result = await updateStudentProfileAction({
            ...fields,
            name: String(fields.name),
          })
          set(
            result.success
              ? "Profile saved."
              : result.error || "Could not save your profile."
          )
        } catch {
          set("Could not connect. Try again.")
        } finally {
          pending(false)
        }
      }}
    >
      {Object.entries({
        name: "Full name",
        email: "Email address",
        phoneNumber: "Mobile number",
        educationLevel: "Class or level",
        institution: "School or college",
        targetExam: "Target examination",
        bio: "About me",
      }).map(([key, title]) => (
        <label key={key}>
          {title}
          <input
            name={key}
            required={key === "name"}
            disabled={key === "email"}
            defaultValue={profile[key as keyof Profile]}
          />
        </label>
      ))}
      <button disabled={busy} className="btn">
        {busy ? "Saving…" : "Save changes"}
      </button>
      <p role="status">{note}</p>
    </form>
  )
}
export function Portal({
  page,
  name,
  tests,
  scores,
  downloads,
  orders,
  profile,
  demo = false,
}: {
  page: PageName
  name: string
  tests: Item[]
  scores: Item[]
  downloads: Item[]
  orders: Item[]
  profile?: Profile
  demo?: boolean
}) {
  const [search, find] = useState(""),
    [filter, select] = useState("")
  const dashboard = page === "dashboard"
  const list = {
    dashboard: scores.slice(0, 3),
    tests,
    evaluations: scores,
    downloads,
    purchases: orders,
    profile: [],
  }[page]
  const results = list.filter(
    (x) =>
      (!filter || x.status === filter) &&
      [x.title, x.meta]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  )
  const latest = scores.find((s) => s.percent !== undefined)
  return (
    <PublicShell student>
      <section className="portal">
        <nav aria-label="Student menu" className="sheet">
          <strong>{name}</strong>
          {Object.entries(pages).map(([k, v], i) => {
            const Icon = symbols[i]
            return (
              <Link
                key={k}
                aria-current={page === k ? "page" : undefined}
                href={"/student/" + k}
              >
                <Icon />
                {v}
              </Link>
            )
          })}
          <button disabled={demo} onClick={() => signOut({ callbackUrl: "/" })}>
            <LogOut />
            Sign out
          </button>
        </nav>
        <div className="workspace">
          <div className="row spread">
            <h1>
              {dashboard ? "Welcome, " + name.split(" ")[0] + "." : pages[page]}
            </h1>
            {demo && <span className="pill">Sample student data</span>}
          </div>
          {dashboard && (
            <>
              <div className="welcome row spread">
                <div>
                  <h3>
                    {tests.find((t) => t.status === "Active")?.title ||
                      "Find your next mock test"}
                  </h3>
                  <Link
                    className="btn"
                    href={tests.length ? "/student/tests" : "/tests"}
                  >
                    {tests.length ? "Open my tests" : "Browse tests"}
                    <ArrowRight />
                  </Link>
                </div>
                <Art n={1} />
              </div>
              <div className="quick">
                {[
                  [
                    "Active tests",
                    tests.filter((t) => t.status === "Active").length,
                    "tests",
                  ],
                  [
                    "Latest score",
                    latest ? latest.percent + "%" : "—",
                    "evaluations",
                  ],
                  ["Study files", downloads.length, "downloads"],
                ].map(([label, n, url]) => (
                  <Link key={label} className="sheet" href={"/student/" + url}>
                    {label}
                    <strong>{n}</strong>
                  </Link>
                ))}
              </div>
              <h3>Recent evaluations</h3>
            </>
          )}
          {page === "profile" && profile ? (
            <ProfileForm profile={profile} demo={demo} />
          ) : (
            <>
              {!dashboard && (
                <div className="tools row">
                  <label className="row">
                    <Search />
                    <input
                      type="search"
                      placeholder={"Search " + pages[page].toLowerCase()}
                      aria-label="Search"
                      value={search}
                      onChange={(e) => find(e.target.value)}
                    />
                  </label>
                  <select
                    aria-label="Filter"
                    value={filter}
                    onChange={(e) => select(e.target.value)}
                  >
                    <option value="">
                      All {page === "downloads" ? "files" : "statuses"}
                    </option>
                    {[...new Set(list.map((x) => x.status))].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="sheet records">
                {results.map((x, i) => (
                  <div className="record row" key={i}>
                    <div>
                      <h4>{x.title}</h4>
                      <p>{x.meta}</p>
                    </div>
                    <span className="pill">{x.status}</span>
                    {x.detail && <b>{x.detail}</b>}
                    {x.url && (
                      <a href={x.url} download className="link">
                        <Download />
                        Download
                      </a>
                    )}
                  </div>
                ))}
                {!results.length && (
                  <div className="empty">
                    <h3>{list.length ? "No matches" : "Nothing here yet"}</h3>
                    {list.length ? (
                      <button
                        className="link"
                        onClick={() => {
                          select("")
                          find("")
                        }}
                      >
                        Clear filters
                      </button>
                    ) : (
                      <Link href="/tests" className="link">
                        Explore test series
                      </Link>
                    )}
                  </div>
                )}
              </div>
              <Link
                className="link"
                href={
                  dashboard
                    ? "/student/evaluations"
                    : page === "tests"
                      ? "/student/downloads"
                      : page === "downloads"
                        ? "/question-papers"
                        : "/tests"
                }
              >
                {dashboard
                  ? "View evaluations"
                  : page === "tests"
                    ? "Open study files"
                    : page === "downloads"
                      ? "Browse question papers"
                      : "Explore test series"}{" "}
                <ArrowRight />
              </Link>
            </>
          )}
        </div>
      </section>
    </PublicShell>
  )
}
