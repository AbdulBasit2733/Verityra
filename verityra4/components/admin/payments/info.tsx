import { useState, useEffect } from "react"
import {
  adminTriggerRefundAction,
  getPaymentLedgerAction,
  type PaymentLedgerItem,
} from "@/actions/payment-actions"
import { type Row, title } from "@/lib/admin/model"
import { useOperation } from "../shared/controls"
const reasons = [
  "STUDENT_REQUEST_7DAY_WINDOW",
  "DUPLICATE_ORDER",
  "TECHNICAL_SUBMISSION_ISSUE",
  "FRAUDULENT_TRANSACTION",
] as const
export function PaymentInfo({ row }: { row: Row }) {
  const [logs, set] = useState<PaymentLedgerItem[]>(),
    [error, failed] = useState(false),
    [refund, show] = useState(false),
    [done, finish] = useState(false)
  const { busy, run, feedback } = useOperation()
  useEffect(() => {
    getPaymentLedgerAction(row.id)
      .then((r) => (r.data ? set(r.data.logs) : failed(true)))
      .catch(() => failed(true))
  }, [row.id, done])
  return (
    <div className="stack">
      <p>
        {row.cells.join(" · ")} · {row.status}
      </p>
      {row.details?.map((d) => (
        <b key={d}>{d}</b>
      ))}
      <h3>Payment ledger</h3>
      {logs
        ? logs.length
          ? logs.map((l) => (
              <div key={l.id}>
                <b>{title(l.eventType)}</b>
                <p>{l.details}</p>
                <small>
                  {l.actorName} ·{" "}
                  {new Date(l.createdAt).toLocaleString("en-IN")}
                </small>
              </div>
            ))
          : "No events recorded"
        : error
          ? "Unable to load ledger."
          : "Loading events…"}
      {!done &&
        (row.refundable ? (
          !refund ? (
            <button className="danger" onClick={() => show(true)}>
              Issue refund
            </button>
          ) : (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                if (confirm("Refund the remaining amount and revoke access?"))
                  run(
                    () =>
                      adminTriggerRefundAction({
                        paymentId: row.id,
                        reason: reasons[Number(data.get("reason"))],
                        adminNotes: String(data.get("notes")),
                        confirmEvaluationForfeiture: data.has("ack"),
                      }),
                    () => finish(true)
                  )
              }}
            >
              <label>
                Reason
                <select name="reason">
                  {reasons.map((r, i) => (
                    <option key={r} value={i}>
                      {title(r)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Audit notes
                <textarea name="notes" required />
              </label>
              <label className="line">
                <input name="ack" type="checkbox" required />I acknowledge that
                access and any evaluation attempts will be forfeited.
              </label>
              <button disabled={busy} className="danger">
                Confirm full refund
              </button>
            </form>
          )
        ) : (
          <p>
            Refund unavailable. Only eligible payments within seven days can be
            refunded.
          </p>
        ))}
      {feedback}
    </div>
  )
}
