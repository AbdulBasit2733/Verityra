import {
  BookOpen,
  GraduationCap,
  Layers,
  RotateCcw,
  School,
  Tag,
} from "lucide-react"
import { Button } from "./ui/button"
import { PopoverDropdownFilter } from "./ui/popover-dropdown-filter"
import { exams } from "@/lib/catalog-facets"
import type { CatalogState } from "./test-catalog-state"

function options(
  values: readonly string[],
  selected: string,
  labels: Record<string, string> = {}
) {
  const choices = new Set(values)
  if (selected && selected !== "ALL") choices.add(selected)
  return Array.from(choices, (value) => ({
    value,
    label: labels[value] ?? value,
  }))
}

export function CatalogFilters({ state: s }: { state: CatalogState }) {
  const filters = [
    {
      key: "format",
      title: "Format",
      icon: Layers,
      allLabel: "All formats",
      value: s.formatFilter,
      options: [
        { value: "BUNDLE", label: "Test series", count: s.formatCounts.bundle },
        {
          value: "SINGLE",
          label: "Subject tests",
          count: s.formatCounts.single,
        },
      ],
    },
    {
      key: "standard",
      title: "Class",
      icon: GraduationCap,
      allLabel: "All classes",
      value: s.standard,
      options: options(s.choices.standards, s.standard),
    },
    {
      key: "category",
      title: "Exam",
      icon: School,
      allLabel: "All exams",
      value: s.category,
      options: options(s.choices.categories, s.category, exams),
    },
    {
      key: "subject",
      title: "Subject",
      icon: BookOpen,
      allLabel: "All subjects",
      value: s.subject,
      options: options(s.choices.subjects, s.subject),
    },
    {
      key: "pricing",
      title: "Price",
      icon: Tag,
      allLabel: "All prices",
      value: s.pricingFilter,
      options: [
        { value: "FREE", label: "Free" },
        { value: "PAID", label: "Paid" },
      ],
    },
  ]
  return (
    <>
      {filters.map(({ key, value, ...filter }) => (
        <PopoverDropdownFilter
          key={key}
          {...filter}
          className="w-full"
          selectedValue={value || "ALL"}
          searchPlaceholder={"Search " + filter.title.toLowerCase()}
          onSelect={(next) => s.update(key, next === "ALL" ? "" : next)}
        />
      ))}
      {s.active > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs font-semibold"
          onClick={s.reset}
        >
          <RotateCcw aria-hidden />
          Clear filters
        </Button>
      )}
    </>
  )
}

export function TestCatalogDesktop({ state }: { state: CatalogState }) {
  return (
    <aside
      aria-label="Test filters"
      className="hidden min-w-0 space-y-4 lg:block"
    >
      <h2 className="font-heading text-lg font-bold">Filter tests</h2>
      <div className="space-y-4 border-t border-border pt-4">
        <CatalogFilters state={state} />
      </div>
    </aside>
  )
}
