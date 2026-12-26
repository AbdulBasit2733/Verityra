import { Skeleton } from "@/components/ui/skeleton"
export function LibraryLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading page"
      className="wrap library-page min-h-screen space-y-6"
    >
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-6 w-1/2" />
      <div className="grid items-start gap-6 border-t pt-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <Skeleton className="hidden h-80 lg:block" />
        <div className="space-y-5">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-10 w-44" />
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
