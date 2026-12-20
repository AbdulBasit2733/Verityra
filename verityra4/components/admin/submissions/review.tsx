"use client"
import { useState } from "react"
import { ExternalLink, RotateCcw, Check } from "lucide-react"
import {
  adminReviewScoreAction,
  adminReevaluateSubmissionAction,
} from "@/actions/evaluation-actions"
import type { Review } from "@/lib/admin/model"
import { useDirty, useOperation, Modal } from "../shared/controls"
export function ReviewScreen({ data }: { data: Review }) {
  return <Sheet key={data.version + data.status} data={data} />
}
function Sheet({ data: d }: { data: Review }) {
  const [questions, set] = useState(d.questions),
    [notes, write] = useState(d.notes),
    [action, choose] = useState(""),
    [document, view] = useState(false)
  const op = useOperation(),
    dirty = useDirty()
  const total = Math.min(
    d.max,
    +questions.reduce((sum, q) => sum + q.marksAwarded, 0).toFixed(2)
  )
  const waiting = ["Pending", "Processing"].includes(d.status)
  function submit() {
    const edits = questions.flatMap((q, i) =>
      q.marksAwarded !== d.questions[i].marksAwarded ||
      q.adminNotes !== d.questions[i].adminNotes
        ? [
            {
              questionEvaluationId: q.id,
              newMarksAwarded: q.marksAwarded,
              adminNotes: q.adminNotes || "",
            },
          ]
        : []
    )
    op.run(
      () =>
        action === "Approve"
          ? adminReviewScoreAction(d.id, edits, notes, d.version)
          : adminReevaluateSubmissionAction(d.id, { force: true }),
      () => {
        dirty(false)
        choose("")
      }
    )
  }
  return (
    <>
      <div className="line between heading">
        <div>
          <h1>{d.name}</h1>
          <p>
            {d.test} · Attempt {d.attempt} · {d.status}
          </p>
        </div>
        <button
          disabled={waiting || op.busy}
          onClick={() => choose("Re-evaluate")}
        >
          <RotateCcw />
          Re-evaluate
        </button>
      </div>
      <button className="mobileToggle" onClick={() => view(!document)}>
        {document ? "Show marks" : "Show answer sheet"}
      </button>
      <div className={"pair review " + (document ? "document" : "marks")}>
        <section className="panel stack">
          <div className="line between">
            <h2>Answer sheet</h2>
            {d.url && (
              <a target="_blank" rel="noreferrer" href={d.url}>
                Open file
                <ExternalLink />
              </a>
            )}
          </div>
          {d.url ? (
            <iframe src={d.url} title="Student answer sheet" />
          ) : (
            <p>Document unavailable.</p>
          )}
        </section>
        <form
          className="stack"
          onChange={() => dirty(true)}
          onSubmit={(e) => {
            e.preventDefault()
            choose("Approve")
          }}
        >
          <section className="panel stack">
            <div className="line between">
              <h2>Score review</h2>
              <strong>
                {total} / {d.max}
              </strong>
            </div>
            {questions.map((q, i) => (
              <div className="question stack" key={q.id}>
                <div className="line between">
                  <b>Question {q.questionNumber}</b>
                  <label className="line">
                    <input
                      aria-label={"Marks for " + q.questionNumber}
                      required
                      type="number"
                      min="0"
                      max={q.maxMarks}
                      step=".01"
                      defaultValue={q.marksAwarded}
                      onChange={(e) =>
                        set(
                          questions.map((x) =>
                            x === q
                              ? { ...x, marksAwarded: +e.target.value }
                              : x
                          )
                        )
                      }
                    />{" "}
                    / {q.maxMarks}
                  </label>
                </div>
                <p>{q.feedback}</p>
                <input
                  aria-label={"Notes for " + q.questionNumber}
                  placeholder="Review note"
                  defaultValue={q.adminNotes || ""}
                  onChange={(e) =>
                    set(
                      questions.map((x) =>
                        x === q ? { ...x, adminNotes: e.target.value } : x
                      )
                    )
                  }
                />
              </div>
            ))}
            {questions.length ? (
              <>
                <label>
                  Overall notes
                  <textarea
                    value={notes}
                    onChange={(e) => write(e.target.value)}
                  />
                </label>
                <button disabled={waiting || op.busy} className="primary">
                  <Check />
                  Approve score
                </button>
              </>
            ) : (
              <p>No marks available for review.</p>
            )}
            {!action && op.feedback}
          </section>
          <section className="panel stack">
            <h2>Evaluation history</h2>
            {d.history.map((s) => (
              <p key={s}>{s}</p>
            ))}
            {!d.history.length && <p>No runs recorded.</p>}
          </section>
        </form>
      </div>
      {action && (
        <Modal
          heading={action + " submission?"}
          close={() => {
            if (!op.busy) choose("")
          }}
        >
          <p>
            {action === "Approve"
              ? "Record " +
                total +
                " / " +
                d.max +
                " and mark the submission complete?"
              : "Start another evaluation? Unsaved changes will be lost."}
          </p>
          {op.feedback}
          <button disabled={op.busy} className="primary" onClick={submit}>
            {action}
          </button>
        </Modal>
      )}
    </>
  )
}
