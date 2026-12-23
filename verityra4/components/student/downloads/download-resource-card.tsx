import { Download, ExternalLink, Eye } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { StudentDownloadResource } from "./types"

type Kind = StudentDownloadResource["type"]
export const fileLabels: Record<Kind, string> = {
  paper: "Test paper",
  template: "Answer sheet",
  "model-answer": "Model answer",
  "question-paper": "Question paper",
}
const tones: Record<Kind, string> = {
  paper: "text-primary",
  template: "text-amber-700",
  "model-answer": "text-emerald-700",
  "question-paper": "text-primary",
}

function PaperIcon({ kind, list }: { kind: Kind; list: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 52 60"
      fill="none"
      className={cn("shrink-0", tones[kind], list ? "w-8" : "w-12")}
    >
      <rect
        x="3"
        y="8"
        width="37"
        height="48"
        rx="4"
        fill="currentColor"
        opacity=".14"
        transform="rotate(-8 21 32)"
      />
      <path
        d="M13 3h22l12 12v34q0 4-4 4H13q-4 0-4-4V7q0-4 4-4Z"
        className="fill-card"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M10 7q0-3 3-3h22l11 11v34q0 3-3 3H13q-3 0-3-3Z"
        fill="currentColor"
        opacity=".055"
      />
      <path
        d="M35 3v9q0 3 3 3h9"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity=".2"
      />
      <path
        d="M16 13h11"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {kind === "template" ? (
        <path
          d="M16 23h24m-24 6h24m-24 6h24m-24 6h24M20 20v25"
          stroke="currentColor"
          strokeOpacity=".65"
        />
      ) : (
        [23, 32, 41].map((y) => (
          <g key={y} stroke="currentColor" strokeLinecap="round">
            {kind === "model-answer" ? (
              <path d={`M15 ${y}l2 2 4-5`} strokeWidth="1.9" />
            ) : (
              <circle cx="18" cy={y} r="2.3" strokeWidth="1.4" />
            )}
            <path
              d={`M25 ${y}h${y === 41 ? 10 : 15}`}
              strokeWidth="2"
              strokeOpacity=".5"
            />
          </g>
        ))
      )}
    </svg>
  )
}

export function DownloadResourceCard({
  resource: r,
  list,
}: {
  resource: StudentDownloadResource
  list: boolean
}) {
  const url = r.fileUrl || ""
  const download = url + (url.includes("?") ? "&" : "?") + "download=1"
  const label = fileLabels[r.type]
  const meta = [label, "PDF", r.version > 1 ? "v" + r.version : null]
    .filter(Boolean)
    .join(" \u00b7 ")
  const save = (
    <a
      data-slot="button"
      href={download}
      download
      aria-label={"Download " + r.title}
      className={cn(
        buttonVariants({ size: "sm", variant: "outline" }),
        "min-w-0 flex-1 gap-2 border-primary/25 bg-secondary/50 text-primary hover:bg-secondary hover:text-primary sm:flex-none"
      )}
    >
      <Download className="size-4" />
      Download
    </a>
  )
  return (
    <li
      className={cn(
        "flex gap-3 bg-card transition-colors focus-within:ring-2 focus-within:ring-ring",
        list
          ? "flex-wrap items-center px-4 py-3 first:rounded-t-lg last:rounded-b-lg"
          : "flex-col justify-between rounded-lg border p-4 hover:border-primary/40"
      )}
    >
      <div className="flex items-start gap-3 sm:flex-1 sm:items-center">
        <PaperIcon kind={r.type} list={list} />
        <div className="min-w-0 space-y-1">
          <p className={cn("text-xs font-semibold", tones[r.type])}>{meta}</p>
          <h3
            title={r.title}
            className="line-clamp-2 text-sm leading-5 font-bold wrap-anywhere text-foreground"
          >
            {r.title}
          </h3>
          {r.description && (
            <p className="text-xs leading-5 text-muted-foreground">
              {r.description}
            </p>
          )}
        </div>
      </div>
      {url ? (
        <div
          className={cn(
            "flex items-center justify-between gap-2",
            list ? "w-full sm:w-auto" : "border-t pt-3"
          )}
        >
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  size="sm"
                  variant="ghost"
                  className="min-w-0 flex-1 sm:flex-none"
                  aria-label={"Preview " + r.title}
                />
              }
            >
              <Eye className="size-4" />
              Preview
            </DialogTrigger>
            <DialogContent className="h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-3 p-4 sm:max-w-[min(58rem,94vw)]">
              <header className="pr-12">
                <DialogTitle className="line-clamp-2 text-base wrap-anywhere">
                  {r.title}
                </DialogTitle>
                <DialogDescription>{meta}</DialogDescription>
              </header>
              <iframe
                className="size-full rounded-md border bg-muted"
                title={"Preview of " + r.title}
                src={url}
              />
              <footer className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"
                >
                  Open in new tab <ExternalLink className="size-4" />
                </a>
                {save}
              </footer>
            </DialogContent>
          </Dialog>
          {save}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">File unavailable</p>
      )}
    </li>
  )
}
