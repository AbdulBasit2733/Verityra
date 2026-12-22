import { Skeleton } from "@/components/ui/skeleton"
export function LibraryLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading"
      className="wrap min-h-screen space-y-6 py-12"
    >
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-6 w-1/2" />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-32 rounded-2xl bg-card" />
      ))}
    </main>
  )
}
