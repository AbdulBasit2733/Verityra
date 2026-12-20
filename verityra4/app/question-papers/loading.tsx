import { PublicShell } from "@/components/common/public-shell"
export default function Loading() {
  return (
    <PublicShell>
      <section role="status">
        <h2>Loading Question Papers…</h2>
        <div className="skeleton" />
      </section>
    </PublicShell>
  )
}
