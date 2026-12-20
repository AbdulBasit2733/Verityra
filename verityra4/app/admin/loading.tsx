export default function Loading() {
  return (
    <div role="status" aria-busy="true">
      Loading workspace…
      <div className="skeleton" />
    </div>
  )
}
