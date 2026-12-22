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
      <Card className="series-card h-full gap-2 p-6 hover:border-primary!">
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
              (price || locked ? "bg-[#fff1c9]" : "bg-[#dbfaeb]")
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
        <p className="mt-auto pt-3 pb-3 text-sm text-muted-foreground">
          {[
            bundle && item.testsCount && item.testsCount + " tests",
            item.durationMinutes && item.durationMinutes + " min",
            item.maxMarks && item.maxMarks + " marks",
            !compact && item.maxAttempts + " attempts",
          ]
            .filter(Boolean)
            .join("　•　")}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-5">
          <strong className="text-xl">
            {known ? (price ? formatInr(price) : "Free") : "See series"}
          </strong>
          <Link
            className="action quiet min-h-11! border-primary! px-4! text-sm text-primary!"
            href={"/tests/" + item.id + query}
          >
            {locked ? "View series" : "View Details"} →
          </Link>
        </div>
        {!compact &&
          bundle &&
          !!item.savingsAmount &&
          item.savingsAmount > 0 && (
            <small>Save {formatInr(item.savingsAmount)}</small>
          )}
      </Card>
    </article>
  )
}
