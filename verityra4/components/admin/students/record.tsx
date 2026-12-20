import { useState, useEffect } from "react"
import Link from "next/link"
import { studentRecord } from "@/lib/admin/student"
export function StudentRecord({ id }: { id: string }) {
  const [data, set] = useState<Awaited<ReturnType<typeof studentRecord>>>(),
    [error, failed] = useState(false)
  useEffect(() => {
    let current = true
    studentRecord(id)
      .then((d) => {
        if (current) set(d)
      })
      .catch(() => failed(true))
    return () => {
      current = false
    }
  }, [id])
  if (!data)
    return (
      <p role="status">
        {error
          ? "Student record unavailable. Close and try again."
          : "Loading history…"}
      </p>
    )
  return (
    <div className="stack">
      <p>{data.profile}</p>
      <h3>Registrations and attempts</h3>
      {data.registrations.length
        ? data.registrations.map((r, i) => <p key={i}>{r}</p>)
        : "No registrations"}
      <h3>Submissions</h3>
      {data.submissions.length
        ? data.submissions.map((s) => (
            <Link key={s.id} href={"/admin/submissions/" + s.id}>
              {s.text}
            </Link>
          ))
        : "No submissions"}
      <h3>Purchases</h3>
      {data.payments.length
        ? data.payments.map((p) => (
            <Link
              key={p.id}
              href={"/admin/payments?q=" + encodeURIComponent(p.id)}
            >
              {p.text}
            </Link>
          ))
        : "No payments"}
    </div>
  )
}
