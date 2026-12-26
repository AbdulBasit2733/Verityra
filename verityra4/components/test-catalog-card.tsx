import { ArrowRight, Clock3, RotateCcw, Files, Target } from "lucide-react"
import Link from "next/link"
import { Art } from "./landing/art"
import { Card } from "./ui/card"
import {
  entryPrice,
  formatInr,
  formatStandard,
} from "@/lib/test-catalog-projection"
import type { TestCatalogItem } from "./test-catalog-client"

function subjectArtwork(topic: string) {
  if (/math|geometry|algebra|jee main/i.test(topic))
    return { tile: "sky", index: 6 }
  if (/physics|jee advanced/i.test(topic))
    return { tile: "periwinkle", index: 7 }
  if (/biology|neet/i.test(topic)) return { tile: "sand", index: 4 }
  if (/science|chemistry/i.test(topic)) return { tile: "mint", index: 3 }
  if (/geography|history/i.test(topic)) return { tile: "sand", index: 1 }
}

function SeriesCover({ item }: { item: TestCatalogItem }) {
  const titleArt = subjectArtwork(item.title)
  const subjectArt = subjectArtwork(item.subject ?? "")
  const conflict = titleArt && subjectArt && titleArt.index !== subjectArt.index
  const { tile, index } =
    item.type === "BUNDLE"
      ? { tile: "sky", index: 0 }
      : (!conflict && (titleArt ?? subjectArt)) || {
          tile: "periwinkle",
          index: 2,
        }
  const standard = formatStandard(item.standard)
  const stream = item.stream?.includes("Board") ? "Boards" : item.stream
  return (
    <div
      className="series-cover"
      style={{ backgroundColor: `var(--tile-${tile})` }}
    >
      <div>
        <b>
          {standard ||
            stream ||
            (item.type === "BUNDLE" ? "Test series" : "Subject test")}
        </b>
        {standard && stream && <span>{stream}</span>}
      </div>
      <Art name={`exam-${index}`} />
    </div>
  )
}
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
  const prefix = formatStandard(item.standard)
  const title =
    prefix && item.title.startsWith(prefix + " ")
      ? item.title.slice(prefix.length).trim() || item.title
      : item.title
  return (
    <article className="min-w-0">
      <Card className="series-card relative flex h-full flex-col gap-2 p-5 sm:p-6">
        {compact ? (
          <SeriesCover item={item} />
        ) : (
          <div className="flex items-center justify-between gap-2 text-sm font-bold text-primary">
            <span>
              {[formatStandard(item.standard), item.stream]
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
        )}
        <h3 className="mt-2 text-xl font-extrabold">{title}</h3>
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
        <div className="series-facts">
          {bundle && !!item.testsCount && (
            <span>
              <Files aria-hidden="true" />
              {item.testsCount} {item.testsCount === 1 ? "test" : "tests"}
            </span>
          )}
          {!!item.durationMinutes && (
            <span>
              <Clock3 aria-hidden="true" />
              {item.durationMinutes} min
            </span>
          )}
          {!!item.maxMarks && (
            <span>
              <Target aria-hidden="true" />
              {item.maxMarks} marks
            </span>
          )}
          {!compact && (
            <span>
              <RotateCcw aria-hidden />
              {item.maxAttempts}{" "}
              {item.maxAttempts === 1 ? "attempt" : "attempts"}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-5">
          <strong className="text-xl">
            {compact && locked && <small className="block">Series only</small>}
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
