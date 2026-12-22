"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FileText } from "lucide-react"

export function PaperPreview({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false)
  return (
    <section aria-label="Paper preview" className="rounded-xl border bg-muted">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <span className="flex items-center gap-2 font-semibold">
          <FileText aria-hidden className="size-5 text-primary" />
          PDF preview
        </span>
        <Button
          variant="outline"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close preview" : "Preview paper"}
        </Button>
      </div>
      {/* Some mobile browsers download embedded PDFs immediately. Load only on request. */}
      {open && (
        <iframe
          src={src + "#toolbar=0"}
          title={title}
          className="h-[min(70dvh,650px)] w-full border-0"
        />
      )}
    </section>
  )
}
