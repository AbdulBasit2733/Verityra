import { Suspense } from "react"
import { TestCatalogClient } from "@/components/test-catalog-client"
import { publicCatalog } from "@/lib/public-catalog"
import { Skeleton } from "@/components/ui/skeleton"
export const revalidate = 300
export const metadata = { title: "Test series and mock tests | iZONE" }
export default async function TestsCatalogPage() {
  const { items, demo } = await publicCatalog()
  return (
    <main className="wrap library-page min-h-screen">
      <h1>Test series and mock tests</h1>
      <p className="text-muted-foreground">
        Choose an individual subject test or a complete series. Each test
        includes up to three attempts.
      </p>
      {demo && (
        <p role="status" className="mb-6 rounded-xl bg-secondary p-4">
          Showing sample tests. Live listings are currently unavailable.
        </p>
      )}
      <Suspense fallback={<Skeleton className="h-64" />}>
        <TestCatalogClient testSeriesList={items} />
      </Suspense>
    </main>
  )
}
