"use client"
import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TableRow, TableCell } from "@/components/ui/table"

export function AdminRecordRow({
  name,
  children,
}: {
  name: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <TableRow data-expandable data-expanded={open}>
      <TableCell>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 font-semibold">{name}</div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Record details"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="md:hidden"
          >
            <ChevronDown className={open ? "rotate-180" : ""} />
          </Button>
        </div>
      </TableCell>
      {children}
    </TableRow>
  )
}
