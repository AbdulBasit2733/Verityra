"use client"
import { useState, type ReactNode } from "react"
import {
  ResizablePanelGroup,
  ResizableHandle,
  ResizablePanel,
} from "@/components/ui/resizable"
import { Button } from "@/components/ui/button"
import type { WorkspaceResourceItem } from "./student-workspace-client"

export function PaperWorkspace({
  papers,
  children,
}: {
  papers: WorkspaceResourceItem[]
  children: ReactNode
}) {
  const [index, setIndex] = useState(0)
  const [paperOpen, setPaperOpen] = useState(false)
  const paper = papers[index] || papers[0]
  const [loaded, setLoaded] = useState("")
  if (!paper) return <section className="paper-workspace">{children}</section>
  const download =
    paper.fileUrl + (paper.fileUrl.includes("?") ? "&" : "?") + "download=1"
  return (
    <section
      className="paper-workspace"
      data-pane={paperOpen ? "paper" : "tasks"}
    >
      <div className="mb-2 flex gap-2 lg:hidden">
        <Button
          variant={paperOpen ? "default" : "outline"}
          aria-pressed={paperOpen}
          onClick={() => setPaperOpen(true)}
        >
          Paper
        </Button>
        <Button
          variant={!paperOpen ? "default" : "outline"}
          aria-pressed={!paperOpen}
          onClick={() => setPaperOpen(false)}
        >
          Test tasks
        </Button>
      </div>
      <div className="lg:h-[max(560px,calc(100dvh-235px))]">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="55%" minSize="28%">
            <div className="flex h-full flex-col overflow-hidden rounded-lg border bg-card">
              <div className="flex flex-wrap items-center gap-3 p-3 text-[13px]">
                {papers.length > 1 ? (
                  <select
                    className="h-[var(--control-md)] min-w-0 flex-1 rounded-md border px-2"
                    value={index}
                    onChange={(e) => setIndex(Number(e.target.value))}
                    aria-label="Question paper"
                  >
                    {papers.map((p, i) => (
                      <option key={p.id} value={i}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <strong className="mr-auto">Question paper</strong>
                )}
                <a
                  href={paper.fileUrl}
                  rel="noreferrer"
                  target="_blank"
                  className="text-primary"
                >
                  Open separately
                </a>
                <a href={download} download className="text-primary">
                  Download
                </a>
              </div>
              {loaded !== paper.fileUrl && (
                <p role="status" className="px-3 text-muted-foreground">
                  Loading paper...
                </p>
              )}
              <iframe
                key={paper.fileUrl}
                className="min-h-[62dvh] w-full flex-1 lg:min-h-0"
                title={paper.title}
                src={paper.fileUrl + "#view=FitH"}
                onLoad={() => setLoaded(paper.fileUrl)}
              />
              <p className="px-3 py-2 text-xs text-muted-foreground">
                If the preview is unavailable, open the paper separately.
              </p>
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle className="mx-2" />
          <ResizablePanel defaultSize="45%" minSize="38%">
            <div className="h-full overflow-y-auto">{children}</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </section>
  )
}
