"use client"
import { useState, useSyncExternalStore, type ReactNode } from "react"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

const subscribe = () => () => {}
function readQueue() {
  try {
    return sessionStorage.getItem("admin-grading-page")
  } catch {
    return null
  }
}
export function ReviewNavigation({ id }: { id: string }) {
  const stored = useSyncExternalStore(subscribe, readQueue, () => null)
  const [search, ...ids] = (stored || "").split("\n")
  const index = ids.indexOf(id)
  const back =
    "/admin/submissions" + (index >= 0 && search.startsWith("?") ? search : "")
  const style = buttonVariants({ variant: "outline", size: "sm" })
  return (
    <>
      <Link className={style} data-slot="button" href={back}>
        Back to submissions
      </Link>
      {index > 0 && (
        <Link
          className={style}
          data-slot="button"
          href={"/admin/submissions/" + encodeURIComponent(ids[index - 1])}
        >
          Previous
        </Link>
      )}
      {index >= 0 && ids[index + 1] && (
        <Link
          className={style}
          data-slot="button"
          href={"/admin/submissions/" + encodeURIComponent(ids[index + 1])}
        >
          Next
        </Link>
      )}
    </>
  )
}
export function AdminReviewWorkspace({
  fileUrl,
  children,
}: {
  fileUrl: string
  children: ReactNode
}) {
  const [documentOpen, setDocumentOpen] = useState(false)
  if (!fileUrl.startsWith("/api/files/")) return <>{children}</>
  return (
    <div
      data-review={documentOpen ? "document" : "marks"}
      className="space-y-2"
    >
      <div className="flex gap-2 lg:hidden">
        {["Marks", "Answer sheet"].map((label, index) => (
          <Button
            key={label}
            aria-pressed={documentOpen === Boolean(index)}
            variant={documentOpen === Boolean(index) ? "default" : "outline"}
            onClick={() => setDocumentOpen(Boolean(index))}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="lg:h-[max(540px,calc(100dvh-255px))]">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="42%" minSize="25%">
            <div className="flex h-full flex-col rounded-lg border bg-white">
              <a
                className="p-3 font-medium text-primary"
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open answer sheet in a new tab
              </a>
              <iframe
                className="min-h-[65dvh] w-full flex-1 lg:min-h-0"
                src={fileUrl}
                title="Student answer sheet"
              />
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle className="mx-2" />
          <ResizablePanel defaultSize="58%" minSize="40%">
            <div className="h-full overflow-auto pr-1">{children}</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
