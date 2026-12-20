"use client"
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="panel" role="alert">
      <h2>Unable to load this workspace</h2>
      <p>
        Check your connection and try again. Refresh before repeating a payment
        or submission action.
      </p>
      <button className="primary" onClick={reset}>
        Try again
      </button>
    </div>
  )
}
