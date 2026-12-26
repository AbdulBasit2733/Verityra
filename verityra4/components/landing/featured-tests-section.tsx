import Link from "next/link"
import { ArrowUpRight, Files } from "lucide-react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { TestCatalogCard } from "../test-catalog-card"
import type { TestCatalogItem } from "../test-catalog-client"
import { entryPrice } from "@/lib/test-catalog-projection"
import { facet } from "@/lib/catalog-facets"
const filters = ["All", "School", "Boards", "NEET", "JEE"]
export function FeaturedTests({
  items,
  demo,
}: {
  items: TestCatalogItem[]
  demo: boolean
}) {
  const priority = (i: TestCatalogItem) =>
    i.isStandalone === false && i.type !== "BUNDLE" ? 2 : entryPrice(i) ? 1 : 0
  const rows = items
    .map((item) => ({ item, categories: facet(item).categories }))
    .sort((a, b) => priority(a.item) - priority(b.item))
  return (
    <section
      className="learn-band bg-muted"
      id="series"
      aria-labelledby="series-title"
    >
      <div className="wrap">
        <h2 id="series-title">
          Find the right{" "}
          <span>
            test series
            <svg viewBox="0 0 230 16" fill="var(--gold)" aria-hidden="true">
              <path d="M2 11Q95 -7 223 8Q237 14 218 13Q114 5 8 16Q0 16 2 11Z" />
            </svg>
          </span>{" "}
          for you.
        </h2>
        <Tabs defaultValue="All" className="series-picker">
          <div className="series-controls">
            <TabsList aria-label="Examinations">
              {filters.map((f) => (
                <TabsTrigger value={f} key={f}>
                  {f}
                </TabsTrigger>
              ))}
            </TabsList>
            <Link className="learn-link" href="/tests">
              View all test series <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          {filters.map((f) => {
            const selected = rows
              .filter(
                (r) => f === "All" || r.categories.includes(f.toUpperCase())
              )
              .slice(0, 3)
            return (
              <TabsContent key={f} value={f}>
                {selected.length ? (
                  <>
                    {demo && (
                      <small className="mb-3 block">
                        Sample catalogue with illustrative pricing
                      </small>
                    )}
                    <div className="featured-list grid gap-5 lg:grid-cols-3">
                      {selected.map(({ item }) => (
                        <TestCatalogCard key={item.id} compact item={item} />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="series-empty" role="status">
                    <Files size={32} aria-hidden="true" />
                    <h3>
                      {f === "All"
                        ? "No tests available yet"
                        : `No ${f} tests available yet`}
                    </h3>
                    <p>Try another exam or practise with a question paper.</p>
                    <Link href="/question-papers" className="learn-link">
                      Explore question papers{" "}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </TabsContent>
            )
          })}
        </Tabs>
      </div>
    </section>
  )
}
