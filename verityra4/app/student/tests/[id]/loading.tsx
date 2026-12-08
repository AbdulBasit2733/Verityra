import { Skeleton } from "@/components/ui/skeleton"

export default function StudentWorkspaceLoading() {
  return (
    <div className="w-full space-y-3">
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-12 w-full" />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-12">
        <Skeleton className="col-span-2 h-24 lg:col-span-4" />
        <Skeleton className="h-24 lg:col-span-2" />
        <Skeleton className="h-24 lg:col-span-2" />
        <Skeleton className="h-24 lg:col-span-2" />
        <Skeleton className="h-24 lg:col-span-2" />
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-[30rem] lg:col-span-8" />
        <Skeleton className="h-80 lg:col-span-4" />
      </div>
    </div>
  )
}
