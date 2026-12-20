"use client"
import Link from "next/link"
import { useState } from "react"
import {
  Search,
  Plus,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  MoreHorizontal,
} from "lucide-react"
import {
  columns,
  filters,
  href,
  masters,
  sections,
  type Collection,
  type Listing,
  type Row,
} from "@/lib/admin/model"
import { pageSize } from "@/lib/admin/policy"
import { Modal, useOperation } from "./controls"
import { MasterFields, saveMaster } from "../masters/fields"
import { StudentRecord } from "../students/record"
import { PaymentInfo } from "../payments/info"
import { reconcilePendingPaymentsAction } from "@/actions/payment-actions"
import {
  deleteSubjectTestAction,
  deleteTestSeriesAction,
  archiveTestSeriesAction,
  togglePublishResultsAction,
  togglePublishSubjectTestAction,
  togglePublishTestSeriesAction,
} from "@/actions/test-series-actions"
import {
  deleteQuestionPaperAction,
  togglePublishQuestionPaperAction,
} from "@/actions/question-paper-actions"

const descriptions = {
  students: "Inspect enrolments, submissions and payment history.",
  payments: "Review transactions, payment history and refund eligibility.",
  submissions:
    "Open an answer sheet to review marks or request another evaluation.",
  tests:
    "Manage individual papers, marking instructions and series assignments.",
  "test-series": "Organise bundles, set pricing and release results.",
  "question-papers":
    "Manage downloadable practice papers and their availability.",
  boards: "Maintain the school boards offered by the institute.",
  subjects: "Maintain subjects used in the test catalogue.",
  standards: "Manage class names and the order students see them in.",
}
const add = {
  boards: "board",
  subjects: "subject",
  standards: "standard",
  "test-series": "series",
  tests: "test",
  "question-papers": "paper",
}
export function Records({ kind, data }: { kind: Collection; data: Listing }) {
  const { rows, page, total, query, filter, sort } = data
  const target = href(kind),
    master = masters.includes(kind),
    creation = add[kind as keyof typeof add]
  const { run, feedback, clear, busy } = useOperation()
  const [row, open] = useState<Row | null>(null),
    [action, choose] = useState("")
  const pages = Math.max(1, Math.ceil(total / pageSize))
  function link(n: number) {
    return (
      target +
      "?" +
      new URLSearchParams({ q: query, filter, sort, page: String(n) })
    )
  }
  function close() {
    if (!busy) {
      open(null)
      choose("")
      clear()
    }
  }
  function dialog(r: Row) {
    open(r)
    choose(
      master
        ? "Edit"
        : kind === "students"
          ? "Student activity"
          : kind === "payments"
            ? "Payment details"
            : "Manage"
    )
    clear()
  }
  const published = row?.status === "Published"
  function execute(form: FormData) {
    const id = row?.id || ""
    if (master) return saveMaster(kind, id, form, action === "Delete")
    if (action === "Reconcile") return reconcilePendingPaymentsAction()
    if (action === "Delete")
      return kind === "tests"
        ? deleteSubjectTestAction(id)
        : kind === "test-series"
          ? deleteTestSeriesAction(id)
          : deleteQuestionPaperAction(id)
    if (action === "Archive") return archiveTestSeriesAction(id)
    if (action.includes("results"))
      return togglePublishResultsAction(id, !row?.results)
    return kind === "tests"
      ? togglePublishSubjectTestAction(id, !published)
      : kind === "test-series"
        ? togglePublishTestSeriesAction(id, !published)
        : togglePublishQuestionPaperAction(id, !published)
  }
  return (
    <>
      <div className="line between heading">
        <div>
          <h1>{sections[kind]}</h1>
          <p>{descriptions[kind]}</p>
        </div>
        {creation &&
          (master ? (
            <button
              className="primary"
              onClick={() => {
                clear()
                choose("Add")
              }}
            >
              <Plus />
              Add {creation}
            </button>
          ) : (
            <Link className="primary" href={target + "/new"}>
              <Plus />
              {kind === "question-papers" ? "Upload" : "Create"} {creation}
            </Link>
          ))}
        {kind === "payments" && (
          <button
            className="primary"
            onClick={() => {
              clear()
              choose("Reconcile")
            }}
          >
            <RefreshCw />
            Reconcile pending
          </button>
        )}
      </div>
      {master && (
        <div className="line tabs">
          {masters.map((m) => (
            <Link
              key={m}
              aria-current={kind === m ? "page" : undefined}
              href={"/admin/masters/" + m}
            >
              {sections[m as Collection]}
            </Link>
          ))}
        </div>
      )}
      {!action && feedback}
      <div className="panel listing">
        <form
          className="line toolbar"
          key={query + filter + sort}
          action={target}
        >
          <label className="finder">
            <Search />
            <input
              type="search"
              aria-label="Search"
              name="q"
              defaultValue={query}
              placeholder={"Search " + sections[kind].toLowerCase()}
            />
          </label>
          <select aria-label="Status" name="filter" defaultValue={filter}>
            <option value="">All statuses</option>
            {filters[kind].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <select aria-label="Sort by date" name="sort" defaultValue={sort}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <button className="primary">Apply</button>
          {(query || filter || sort === "oldest") && (
            <Link href={target}>Clear</Link>
          )}
        </form>
        {rows.length ? (
          <table>
            <thead>
              <tr>
                {[...columns[kind], "Status", "Actions"].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.name}</strong>
                    <small>{r.subtitle}</small>
                  </td>
                  {r.cells.map((value, i) => (
                    <td key={i} data-label={columns[kind][i + 1]}>
                      {value}
                    </td>
                  ))}
                  <td data-label="Status">
                    <span className="badge" data-state={r.status}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <div className="line">
                      {["submissions", "tests", "test-series"].includes(
                        kind
                      ) && (
                        <Link href={target + "/" + r.id}>
                          {kind === "submissions" ? "Review" : "Edit"}
                          <ArrowRight />
                        </Link>
                      )}
                      {kind !== "submissions" && (
                        <button
                          title={"Actions for " + r.name}
                          aria-label={"Actions for " + r.name}
                          onClick={() => dialog(r)}
                        >
                          {kind === "students" || kind === "payments" ? (
                            "Details"
                          ) : master ? (
                            "Edit"
                          ) : (
                            <MoreHorizontal />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty">
            <h2>
              {query || filter
                ? "No matching records"
                : "No records on this page"}
            </h2>
            {query || filter || page > 1 ? (
              <Link href={target}>Show all records</Link>
            ) : (
              <p>New records will appear here.</p>
            )}
          </div>
        )}
        <div className="line between pager">
          <span>{total} records</span>
          <div className="line">
            {page > 1 && (
              <Link href={link(page - 1)} aria-label="Previous page">
                <ChevronLeft />
              </Link>
            )}
            Page {page} of {pages}
            {page < pages && (
              <Link href={link(page + 1)} aria-label="Next page">
                <ChevronRight />
              </Link>
            )}
          </div>
        </div>
      </div>
      {action && (
        <Modal
          heading={action + (master ? " " + creation : "")}
          close={close}
          wide={kind === "students" || kind === "payments"}
        >
          {row && (
            <div>
              <h3>{row.name}</h3>
              <p>{row.subtitle}</p>
            </div>
          )}
          {kind === "students" && row ? (
            <StudentRecord id={row.id} />
          ) : kind === "payments" && row ? (
            <PaymentInfo row={row} />
          ) : action === "Manage" && row ? (
            <div className="stack">
              {row.url && /^(\/[^/\\]|https:\/\/)/.test(row.url) && (
                <a href={row.url} target="_blank" rel="noreferrer">
                  Preview document <ArrowRight />
                </a>
              )}
              <button
                onClick={() => choose(published ? "Unpublish" : "Publish")}
              >
                {published ? "Unpublish" : "Publish"}
              </button>
              {kind === "test-series" && (
                <>
                  <button
                    onClick={() =>
                      choose(row.results ? "Hide results" : "Release results")
                    }
                  >
                    {row.results ? "Hide" : "Release"} results
                  </button>
                  {row.status !== "Archived" && (
                    <button onClick={() => choose("Archive")}>Archive</button>
                  )}
                </>
              )}
              {row.linked ? (
                <p>Linked records prevent deletion.</p>
              ) : (
                <button className="danger" onClick={() => choose("Delete")}>
                  Delete
                </button>
              )}
            </div>
          ) : (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                const form = new FormData(e.currentTarget)
                run(
                  () => execute(form),
                  () => {
                    open(null)
                    choose("")
                  }
                )
              }}
            >
              {master && action !== "Delete" ? (
                <MasterFields kind={kind} row={row} />
              ) : (
                <p>
                  {action === "Delete"
                    ? "Permanently remove this record? This cannot be undone."
                    : action === "Reconcile"
                      ? "Check outstanding payment orders with the provider and update their status?"
                      : "Confirm this change to student access and visibility."}
                </p>
              )}
              {feedback}
              <div className="line">
                {master && row && action === "Edit" && (
                  <button
                    type="button"
                    className="danger"
                    onClick={() => choose("Delete")}
                  >
                    Delete
                  </button>
                )}
                <button type="button" onClick={close}>
                  Cancel
                </button>
                <button
                  disabled={busy}
                  className={action === "Delete" ? "danger" : "primary"}
                >
                  {master && action !== "Delete"
                    ? "Save changes"
                    : "Confirm " + action.toLowerCase()}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </>
  )
}
