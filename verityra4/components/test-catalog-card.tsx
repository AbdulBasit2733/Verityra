import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { Card } from "./ui/card"
import {
  entryPrice,
  formatInr,
  formatStandard,
} from "@/lib/test-catalog-projection"
import type { TestCatalogItem } from "./test-catalog-client"
export function TestCatalogCard({
  item,
  compact = false,
  query = "",
}: {
  item: TestCatalogItem
  compact?: boolean
  query?: string
}) {
  const bundle = item.type === "BUNDLE",
    locked = !bundle && item.isStandalone === false
  const price = entryPrice(item),
    known = !locked || item.parentBundlePrice != null
  return (
    <article className="min-w-0">
      <Card className="series-card relative flex h-full flex-col gap-2 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 font-bold text-primary">
          <span>
            {[
              formatStandard(item.standard),
              compact && item.stream?.includes("Board")
                ? "Boards"
                : item.stream,
            ]
              .filter(Boolean)
              .join(" · ") || (bundle ? "Test series" : "Subject test")}
          </span>
          <span
            className={
              "shrink-0 rounded-full px-3 py-1 text-sm text-foreground " +
              (price || locked
                ? "bg-[var(--tile-sand)]"
                : "bg-[var(--tile-mint)]")
            }
          >
            {locked ? "Series only" : price ? "Paid" : "Free"}
          </span>
        </div>
        <h3 className="mt-2 text-xl font-extrabold">{item.title}</h3>
        <p>
          {bundle && compact && item.includedSubjects?.length
            ? item.includedSubjects.length + " subjects"
            : bundle
              ? item.includedSubjects?.join(", ")
              : item.subject}
        </p>
        {item.parentSeriesTitle && !compact && (
          <small>Part of {item.parentSeriesTitle}</small>
        )}
        {!compact &&
          bundle &&
          !!item.savingsAmount &&
          item.savingsAmount > 0 && (
            <small>Save {formatInr(item.savingsAmount)}</small>
          )}
        <p className="mt-auto pt-3 pb-3 text-sm text-muted-foreground">
          {[
            bundle && item.testsCount && item.testsCount + " tests",
            item.durationMinutes && item.durationMinutes + " min",
            item.maxMarks && item.maxMarks + " marks",
            !compact && item.maxAttempts + " attempts",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-5">
          <strong className="text-xl">
            {known ? (price ? formatInr(price) : "Free") : "See series"}
          </strong>
          <Link
            aria-label={
              (locked ? "View series: " : "View details: ") + item.title
            }
            className="series-link action quiet min-h-11! border-primary! px-4! text-sm text-primary!"
            href={"/tests/" + item.id + query}
          >
            {locked ? "View series" : "View details"}{" "}
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </Card>
    </article>
  )
}
