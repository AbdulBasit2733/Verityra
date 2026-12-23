import { Skeleton } from "@/components/ui/skeleton"
export function StudentLoading({
  view,
}: {
  view:
    "dashboard" | "downloads" | "list" | "profile" | "workspace" | "feedback"
}) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading {view}</span>
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-9 w-20" />
      </div>
      {view === "dashboard" && <Skeleton className="h-40 w-full" />}
      {["dashboard", "list", "downloads", "feedback"].includes(view) && (
        <Skeleton
          className={view === "downloads" ? "h-28 w-full" : "h-20 w-full"}
        />
      )}
      {view === "dashboard" && <Skeleton className="h-72 w-full" />}
      <div
        className={
          view === "downloads"
            ? "grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3"
            : view === "list" || view === "feedback"
              ? "space-y-3"
              : "grid gap-4 lg:grid-cols-2"
        }
      >
        {Array.from(
          { length: view === "workspace" || view === "dashboard" ? 2 : 6 },
          (_, i) => (
            <Skeleton
              key={i}
              className={
                view === "workspace"
                  ? "h-[60dvh]"
                  : view === "downloads" || view === "dashboard"
                    ? "h-40"
                    : "h-16"
              }
            />
          )
        )}
      </div>
    </div>
  )
}
