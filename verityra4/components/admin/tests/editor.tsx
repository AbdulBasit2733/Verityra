"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Check, FileText } from "lucide-react"
import { href, type EditorData, type Options } from "@/lib/admin/model"
import { useDirty, useOperation } from "../shared/controls"
import {
  createTestSeriesAction,
  updateTestSeriesAction,
  prepareSubjectTestDocumentUploadsAction,
  saveSubjectTestFormAction,
  assignSubjectTestToSeriesAction,
  unassignSubjectTestFromSeriesAction,
  type CreateTestSeriesInput,
} from "@/actions/test-series-actions"
import { uploadQuestionPaperAction } from "@/actions/question-paper-actions"
import { uploadFileToSignedUrl } from "@/lib/direct-upload"
const docs = [
  [
    "paper",
    "Question paper",
    "paperFile",
    "uploadedPaperPath",
    "clearQuestionPaper",
  ],
  [
    "model",
    "Model answer",
    "modelAnswerFile",
    "uploadedModelPath",
    "clearModelAnswer",
  ],
  [
    "template",
    "Answer sheet template",
    "answerSheetTemplateFile",
    "uploadedTemplatePath",
    "clearAnswerSheet",
  ],
] as const
async function saveTest(f: FormData, id?: string) {
  const files = docs.flatMap(([role, , key]) => {
    const file = f.get(key)
    return file instanceof File && file.size
      ? [
          {
            role,
            fileName: file.name,
            mimeType: file.type,
            fileSize: file.size,
          },
        ]
      : []
  })
  if (files.length) {
    const res = await prepareSubjectTestDocumentUploadsAction({
      testId: id,
      files,
    })
    if (!res.success || !res.data)
      return { success: false, error: res.error || "Could not prepare upload." }
    for (const [role, , key, path] of docs) {
      const target = res.data.uploads[role]
      if (target?.mode === "signed") {
        await uploadFileToSignedUrl(target.signedUrl, f.get(key) as File)
        f.delete(key)
        f.set(path, target.storagePath)
      }
    }
  }
  f.set("mode", id ? "edit" : "create")
  f.set("id", id || "")
  return saveSubjectTestFormAction(f)
}
type Props = {
  kind: "tests" | "test-series" | "question-papers"
  item: EditorData
  options: Options
}
export function Editor({ kind, item, options }: Props) {
  const series = kind === "test-series",
    paper = kind === "question-papers",
    id = item.id
  const [step, go] = useState(0),
    [summary, set] = useState<string[]>([]),
    [single, toggle] = useState(item.isStandalone ?? true)
  const op = useOperation(),
    dirty = useDirty(),
    router = useRouter()
  const steps = [
    "Details",
    series ? "Schedule & instructions" : "Documents",
    "Review",
  ]
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    for (const el of form.querySelectorAll<HTMLInputElement>(
      "fieldset:not([hidden]) input,fieldset:not([hidden]) select,fieldset:not([hidden]) textarea"
    ))
      if (!el.reportValidity()) return
    const f = new FormData(form),
      v = (k: string) => String(f.get(k) || "")
    if (!f.has("isPublished")) f.set("isPublished", "false")
    if (step < 2) {
      if (v("endDate") && v("endDate") < v("startDate")) {
        const end = form.elements.namedItem("endDate") as HTMLInputElement
        end.setCustomValidity("Choose a date on or after the start.")
        end.reportValidity()
        return
      }
      set([
        v("title"),
        v("maxMarks") + " marks",
        v("durationMinutes") + " minutes",
        ...docs.map((d) => (f.get(d[2]) as File)?.name).filter(Boolean),
      ])
      go(step + 1)
      window.scrollTo(0, 0)
      return
    }
    op.run(
      async () => {
        if (paper) return uploadQuestionPaperAction(f)
        if (!series) return saveTest(f, id)
        const isPublished = v("isPublished") === "true"
        const input: CreateTestSeriesInput = {
          title: v("title"),
          description: v("description"),
          academicYear: v("academicYear"),
          standard: v("standard"),
          stream: v("stream"),
          type: v("type") as CreateTestSeriesInput["type"],
          price: +v("price"),
          bundlePrice: v("bundlePrice") ? +v("bundlePrice") : undefined,
          maxMarks: +v("maxMarks"),
          maxAttempts: +v("maxAttempts"),
          durationMinutes: +v("durationMinutes"),
          startDate: v("startDate"),
          endDate: v("endDate"),
          studentInstructions: v("studentInstructions"),
          privateEvaluationInstructions: v("privateEvaluationInstructions"),
          status: isPublished ? "PUBLISHED" : "DRAFT",
        }
        return id
          ? updateTestSeriesAction(id, { ...input, isPublished })
          : createTestSeriesAction(input)
      },
      () => {
        dirty(false)
        router.push(href(kind))
      }
    )
  }
  function suggestion(
    label: string,
    name: string,
    values: string[],
    value?: string | null
  ) {
    return (
      <label>
        {label}
        <input
          required
          name={name}
          defaultValue={value || ""}
          list={name}
          placeholder={"Enter " + label.toLowerCase()}
        />
        <datalist id={name}>
          {values.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </datalist>
      </label>
    )
  }
  return (
    <div className="editor stack">
      <div>
        <h1>
          {id ? "Edit" : paper ? "Upload" : "New"}{" "}
          {series ? "test series" : paper ? "question paper" : "subject test"}
        </h1>
        <p>
          {item.title ||
            "Set the academic details and check access before saving."}
        </p>
      </div>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <b>{i < step ? <Check /> : i + 1}</b>
            {s}
          </li>
        ))}
      </ol>
      <form
        className="panel stack"
        noValidate
        onChange={() => dirty(true)}
        onSubmit={submit}
      >
        <fieldset hidden={step !== 0}>
          <h2>Academic details</h2>
          <label>
            Title
            <input
              name="title"
              required
              pattern=".*\\S.*"
              placeholder="Class 10 · Science practice paper"
              defaultValue={item.title}
            />
          </label>
          <div className="pair">
            {series ? (
              <>
                {suggestion(
                  "Standard",
                  "standard",
                  options.standards,
                  item.standard
                )}
                <label>
                  Stream
                  <input
                    name="stream"
                    placeholder="Science"
                    defaultValue={item.stream || ""}
                  />
                </label>
                <label>
                  Academic year
                  <input
                    required
                    name="academicYear"
                    defaultValue={
                      item.academicYear || String(new Date().getFullYear())
                    }
                  />
                </label>
                <label>
                  Format
                  <select name="type" defaultValue={item.type}>
                    <option value="BUNDLE">Bundle</option>
                    <option value="SINGLE_TEST">Single test</option>
                  </select>
                </label>
              </>
            ) : (
              <>
                {suggestion(
                  "Subject",
                  "subject",
                  options.subjects,
                  item.subject
                )}
                <label>
                  Test series
                  <select
                    name="testSeriesId"
                    required={!single}
                    defaultValue={item.testSeriesId || ""}
                  >
                    <option value="">No series</option>
                    {options.series.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                </label>
                {paper && (
                  <>
                    {suggestion("Board or exam", "category", [
                      ...options.boards,
                      "NEET",
                      "JEE Main",
                      "JEE Advanced",
                    ])}
                    <label>
                      Year
                      <input
                        type="number"
                        min="1900"
                        required
                        name="year"
                        defaultValue={new Date().getFullYear()}
                      />
                    </label>
                  </>
                )}
              </>
            )}
            <label>
              Maximum marks
              <input
                type="number"
                min="1"
                max="10000"
                required
                name="maxMarks"
                defaultValue={item.maxMarks ?? 80}
              />
            </label>
            <label>
              Duration (minutes)
              <input
                type="number"
                min="1"
                required
                name="durationMinutes"
                defaultValue={item.durationMinutes ?? 180}
              />
            </label>
            {!paper && (
              <label>
                Attempts per student
                <input
                  type="number"
                  min="1"
                  max="3"
                  required
                  name="maxAttempts"
                  defaultValue={item.maxAttempts ?? 3}
                />
              </label>
            )}
            {!series && (
              <label className="line">
                <input
                  type="checkbox"
                  name="isStandalone"
                  value="true"
                  checked={single}
                  onChange={(e) => toggle(e.target.checked)}
                />
                Available separately
              </label>
            )}
            {(series || single) && (
              <label>
                Price (₹) · 0 for free
                <input
                  type="number"
                  min="0"
                  step=".01"
                  required
                  name={paper ? "standalonePrice" : "price"}
                  defaultValue={(item.price || 0) / 100}
                />
              </label>
            )}
            {series && (
              <label>
                Bundle price (₹)
                <input
                  type="number"
                  min="0"
                  step=".01"
                  name="bundlePrice"
                  defaultValue={
                    item.bundlePrice == null ? "" : item.bundlePrice / 100
                  }
                />
              </label>
            )}
          </div>
          <label>
            Description
            <textarea
              name="description"
              defaultValue={item.description || ""}
            />
          </label>
        </fieldset>
        <fieldset hidden={step !== 1}>
          <h2>{steps[1]}</h2>
          {series ? (
            <div className="pair">
              {(["startDate", "endDate"] as const).map((key, i) => (
                <label key={key}>
                  {i ? "End" : "Start"} date
                  <input
                    type="date"
                    name={key}
                    defaultValue={item[key]}
                    onChange={(e) =>
                      (
                        e.target.form!.elements.namedItem(
                          "endDate"
                        ) as HTMLInputElement
                      ).setCustomValidity("")
                    }
                  />
                </label>
              ))}
            </div>
          ) : (
            docs.slice(0, paper ? 1 : 3).map(([, label, key, , clear]) => (
              <div key={key}>
                <label>
                  {label} · {paper ? "PDF" : "PDF or image"}
                  <input
                    type="file"
                    required={paper}
                    name={key}
                    accept={
                      paper
                        ? "application/pdf"
                        : "application/pdf,image/png,image/jpeg,image/webp"
                    }
                  />
                </label>
                {item.files?.[key] && (
                  <div className="line">
                    <a target="_blank" rel="noreferrer" href={item.files[key]!}>
                      View current file
                    </a>
                    <label className="line">
                      <input type="checkbox" name={clear} value="true" />
                      Remove
                    </label>
                  </div>
                )}
              </div>
            ))
          )}
          {!paper && (
            <>
              <label>
                Student instructions
                <textarea
                  name="studentInstructions"
                  defaultValue={item.studentInstructions || ""}
                />
              </label>
              <label>
                Private evaluation instructions
                <textarea
                  name="privateEvaluationInstructions"
                  defaultValue={item.privateEvaluationInstructions || ""}
                />
              </label>
            </>
          )}
        </fieldset>
        <fieldset hidden={step !== 2}>
          <h2 className="line">
            <FileText />
            {summary[0]}
          </h2>
          <p>{summary.slice(1).join(" · ")}</p>
          <label className="line">
            <input
              type="checkbox"
              name="isPublished"
              value="true"
              defaultChecked={item.isPublished}
            />
            Publish immediately
          </label>
        </fieldset>
        {op.feedback}
        <div className="line between">
          <Link href={href(kind)}>Cancel</Link>
          <div className="line">
            {step > 0 && (
              <button
                type="button"
                disabled={op.busy}
                onClick={() => {
                  op.clear()
                  go(step - 1)
                }}
              >
                Back
              </button>
            )}
            <button className="primary" disabled={op.busy}>
              {step === 2 ? "Save" : "Continue"}
              <ArrowRight />
            </button>
          </div>
        </div>
      </form>
      {series && id && <Assignments id={id} item={item} options={options} />}
    </div>
  )
}
function Assignments({
  id,
  item,
  options,
}: {
  id: string
  item: EditorData
  options: Options
}) {
  const op = useOperation()
  return (
    <section className="panel stack">
      <h2>Assigned tests</h2>
      {item.assigned?.map((x) => (
        <div className="line between" key={x.id}>
          {x.title}
          <button
            disabled={op.busy}
            onClick={() => {
              if (confirm("Remove this test from the series?"))
                op.run(() => unassignSubjectTestFromSeriesAction(x.id))
            }}
          >
            Remove
          </button>
        </div>
      ))}
      <form
        className="line"
        onSubmit={(e) => {
          e.preventDefault()
          const key = new FormData(e.currentTarget).get("test") as string
          op.run(() => assignSubjectTestToSeriesAction(key, id))
        }}
      >
        <select name="test" required aria-label="Available tests">
          <option value="">Select a test</option>
          {options.tests.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        <button disabled={op.busy}>Assign</button>
      </form>
      {op.feedback}
    </section>
  )
}
