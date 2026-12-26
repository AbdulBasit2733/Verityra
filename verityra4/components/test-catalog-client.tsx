"use client"

import { useSyncExternalStore } from "react"
import { exams } from "@/lib/catalog-facets"
import Link from "next/link"
import { useTestCatalogState, sorts } from "./test-catalog-state"
import { Choice } from "./landing/test-finder"
import { Search } from "lucide-react"
import { Input } from "./ui/input"
import { GlobalPagination } from "./ui/pagination"
import { TestCatalogCard } from "./test-catalog-card"
import { TestCatalogDesktop } from "./test-catalog-desktop"
import { TestCatalogMobile } from "./test-catalog-mobile"

export interface TestCatalogItem {
  id: string
  title: string
  slug: string
  description: string
  price: number
  bundlePrice?: number
  maxMarks: number
  durationMinutes: number
  maxAttempts: number
  studentInstructions?: string
  papersCount?: number
  templatesCount?: number
  type?: "BUNDLE" | "SINGLE_TEST"
  standard?: string
  subject?: string
  testsCount?: number
  includedSubjects?: string[]
  badge?: string
  createdAt?: string
  stream?: string | null
  isStandalone?: boolean
  parentSeriesId?: string | null
  parentSeriesTitle?: string | null
  parentBundlePrice?: number | null
  individualTotalPrice?: number | null
  savingsAmount?: number | null
}

const subscribe = () => () => {}

export function TestCatalogClient({
  testSeriesList,
}: {
  testSeriesList: TestCatalogItem[]
}) {
  // Avoid accepting search input before the URL update handler is attached.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const state = useTestCatalogState(testSeriesList)
  const noFree =
    !state.total &&
    state.pricingFilter === "FREE" &&
    state.active === 1 &&
    !state.searchQuery
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
      <TestCatalogDesktop state={state} />
      <section className="min-w-0 space-y-5">
        {noFree && (
          <div role="status" className="rounded-2xl bg-muted p-5 sm:p-6">
            <h2 className="text-xl font-bold">
              No free tests are available right now
            </h2>
            <p className="mt-2 mb-5 text-muted-foreground">
              Practise with a question paper or compare all test series.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/question-papers" className="action">
                Question papers
              </Link>
              <button className="action quiet" onClick={state.reset}>
                View all tests
              </button>
            </div>
          </div>
        )}
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            disabled={!ready}
            aria-label="Search tests"
            className="h-12 bg-card pl-11! text-base"
            placeholder="Search tests or subjects"
            value={state.searchQuery}
            onChange={(e) => state.update("q", e.target.value)}
          />
        </div>
        {state.active > 0 && (
          <div className="flex flex-wrap gap-2">
            {[
              [
                "standard",
                state.standard &&
                  (/^\d+$/.test(state.standard)
                    ? "Class " + state.standard
                    : state.standard),
              ],
              ["category", exams[state.category as keyof typeof exams]],
              ["subject", state.subject],
              [
                "pricing",
                state.pricingFilter === "FREE"
                  ? "Free"
                  : state.pricingFilter === "PAID"
                    ? "Paid"
                    : "",
              ],
              [
                "format",
                state.formatFilter === "BUNDLE"
                  ? "Series"
                  : state.formatFilter === "SINGLE"
                    ? "Individual"
                    : "",
              ],
            ].map(
              ([key, label]) =>
                label && (
                  <button
                    className="min-h-11 rounded-full bg-secondary px-4 text-sm font-semibold"
                    key={key}
                    onClick={() => state.update(key, "")}
                    aria-label={"Remove " + label}
                  >
                    {label} &times;
                  </button>
                )
            )}
          </div>
        )}
        <TestCatalogMobile state={state} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="font-semibold">
            {state.total} {state.total === 1 ? "result" : "results"}
          </p>
          {state.total > 1 && (
            <div className="max-w-52 min-w-0 flex-1">
              <Choice
                value={state.sortBy}
                label="sort order"
                labels={sorts}
                values={Object.keys(sorts)}
                onChange={(v) => state.update("sort", v)}
                required
              />
            </div>
          )}
        </div>
        <div className="grid gap-5 empty:hidden min-[1480px]:grid-cols-3 md:grid-cols-2">
          {state.pageItems.map((item) => (
            <TestCatalogCard key={item.id} item={item} query={state.query} />
          ))}
        </div>
        {!state.total && !noFree && (
          <div className="rounded-2xl border bg-card p-8">
            <h2 className="text-xl font-bold">No matching tests</h2>
            <p className="my-3">Try another subject or a different exam.</p>
            <div className="flex flex-wrap gap-4">
              <button className="action" onClick={state.reset}>
                Reset filters
              </button>
              <Link href="/question-papers" className="action quiet">
                Question papers
              </Link>
            </div>
          </div>
        )}
        {state.total > 6 && (
          <GlobalPagination
            currentPage={state.currentPage}
            totalItems={state.total}
            totalPages={state.totalPages}
            pageSize={state.pageSize}
            pageSizeOptions={[6, 9, 12]}
            onPageChange={(n) => state.update("page", String(n))}
            onPageSizeChange={(n) => {
              state.setPageSize(n)
              state.update("page", "1")
            }}
          />
        )}
      </section>
    </div>
  )
}
