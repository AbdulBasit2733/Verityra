import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Choice } from "./landing/test-finder"
import { exams } from "@/lib/catalog-facets"
import type { CatalogState } from "./test-catalog-state"
export function CatalogFilters({ state: s }: { state: CatalogState }) {
  // Keep Base UI popups within the mobile sheet focus boundary.
  const container = useRef<HTMLDivElement>(null)
  const labels = { ...exams, FREE: "Free", PAID: "Paid" }
  return (
    <div ref={container} className="grid min-w-0 gap-5">
      <div className="grid gap-1">
        <strong>Format</strong>
        {(
          [
            ["ALL", "All formats", s.formatCounts.all],
            ["BUNDLE", "Test series", s.formatCounts.bundle],
            ["SINGLE", "Subject tests", s.formatCounts.single],
          ] as const
        ).map(([v, label, count]) => (
          <Button
            key={v}
            variant={v === s.formatFilter ? "secondary" : "ghost"}
            className="justify-between px-3"
            aria-pressed={v === s.formatFilter}
            onClick={() => s.update("format", v === "ALL" ? "" : v)}
          >
            {label}
            <span>{count}</span>
          </Button>
        ))}
      </div>
      {(
        [
          ["standard", "class", s.standard, s.choices.standards],
          ["category", "exam", s.category, s.choices.categories],
          ["subject", "subject", s.subject, s.choices.subjects],
          [
            "pricing",
            "price",
            s.pricingFilter === "ALL" ? "" : s.pricingFilter,
            ["FREE", "PAID"],
          ],
        ] as const
      ).map(([key, name, value, values]) => (
        <div className="grid min-w-0 gap-2" key={key}>
          <span className="text-sm font-semibold capitalize">{name}</span>
          <Choice
            container={container}
            label={name}
            value={value}
            values={Array.from(new Set([...values, ...(value ? [value] : [])]))}
            labels={labels}
            onChange={(v) => s.update(key, v)}
          />
        </div>
      ))}
      <Button variant="outline" onClick={s.reset}>
        Clear filters
      </Button>
    </div>
  )
}
export function TestCatalogDesktop({ state }: { state: CatalogState }) {
  return (
    <aside aria-label="Test filters" className="hidden min-w-0 lg:block">
      <CatalogFilters state={state} />
    </aside>
  )
}
