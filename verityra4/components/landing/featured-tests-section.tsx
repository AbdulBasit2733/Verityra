import Link from "next/link"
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
    <section className="learn-band bg-muted" id="series">
      <div className="wrap">
        <div className="section-title">
          <h2>Find the right test series for you.</h2>
          <Link className="learn-link" href="/tests">
            View all test series ↗
          </Link>
        </div>
        <Tabs defaultValue="All" className="learn-gap gap-7">
          <div className="section-title">
            <TabsList aria-label="Examinations">
              {filters.map((f) => (
                <TabsTrigger value={f} key={f}>
                  {f}
                </TabsTrigger>
              ))}
            </TabsList>
            {demo && <small>Sample catalogue · Illustrative pricing</small>}
          </div>
          {filters.map((f) => {
            const selected = rows
              .filter(
                (r) => f === "All" || r.categories.includes(f.toUpperCase())
              )
              .slice(0, 3)
            return (
              <TabsContent key={f} value={f}>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {selected.map(({ item }) => (
                    <TestCatalogCard key={item.id} compact item={item} />
                  ))}
                </div>
                {!selected.length && (
                  <p role="status">
                    No {f === "All" ? "" : f} tests available right now.{" "}
                    <Link href="/question-papers" className="learn-link">
                      Explore question papers →
                    </Link>
                  </p>
                )}
              </TabsContent>
            )
          })}
        </Tabs>
      </div>
    </section>
  )
}
