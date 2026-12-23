import type { ReactNode } from "react"
export function StudentMetrics({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="student-metrics">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
