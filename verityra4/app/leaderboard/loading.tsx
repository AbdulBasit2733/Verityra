import { Skeleton } from "@/components/ui/skeleton"

export default function LeaderboardLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F1F6FF]/60 dark:bg-background">
      <main className="flex-1">
        {/* Hero Header Skeleton */}
        <section className="border-b border-[#DCE7FA] bg-gradient-to-br from-white via-[#F1F6FF] to-[#E4F0FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 dark:border-border dark:from-background dark:via-background dark:to-muted/40">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-40 rounded-sm" />
              <Skeleton className="h-6 w-28 rounded-sm" />
            </div>
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-8">
                <Skeleton className="h-11 w-64 sm:w-80" />
                <Skeleton className="h-5 w-full max-w-xl" />
              </div>
              <Skeleton className="h-16 rounded-md lg:col-span-4" />
            </div>
          </div>
        </section>

        {/* Workspace Skeleton */}
        <section className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="space-y-4">
            <Skeleton className="h-10 w-full max-w-sm rounded-md" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-[26rem] w-full rounded-xl" />
        </section>
      </main>
    </div>
  )
}
