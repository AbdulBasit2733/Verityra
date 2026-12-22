"use client"

import { exams } from "@/lib/catalog-facets"
import Link from "next/link"
import { useTestCatalogState, sorts } from "./test-catalog-state"
import { Choice } from "./landing/test-finder"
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

export function TestCatalogClient({
  testSeriesList,
}: {
  testSeriesList: TestCatalogItem[]
}) {
  const state = useTestCatalogState(testSeriesList)
  const noFree =
    state.pricingFilter === "FREE" && state.active === 1 && !state.searchQuery
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
      <TestCatalogDesktop state={state} />
      <section className="min-w-0 space-y-5">
        <Input
          type="search"
          aria-label="Search tests"
          className="h-12 bg-card text-base"
          placeholder="Search tests, subjects or exams"
          value={state.searchQuery}
          onChange={(e) => state.update("q", e.target.value)}
        />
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TestCatalogMobile state={state} />
          <p aria-live="polite" className="font-semibold">
            {state.total} {state.total === 1 ? "result" : "results"}
          </p>
          <div className="w-full sm:w-52">
            <Choice
              value={state.sortBy}
              label="sort order"
              labels={sorts}
              values={Object.keys(sorts)}
              onChange={(v) => state.update("sort", v)}
              required
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {state.pageItems.map((item) => (
            <TestCatalogCard key={item.id} item={item} query={state.query} />
          ))}
        </div>
        {!state.total && (
          <div className="rounded-2xl border bg-card p-8">
            <h2 className="text-xl font-bold">
              {noFree
                ? "No free tests are available right now"
                : "No matching tests"}
            </h2>
            <p className="my-3">
              {noFree
                ? "Browse the full catalogue or practise with a question paper."
                : "Try another subject or a different exam."}
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="action" onClick={state.reset}>
                {noFree ? "View all tests" : "Reset filters"}
              </button>
              <Link href="/question-papers" className="action quiet">
                Question papers
              </Link>
            </div>
          </div>
        )}
        {state.total > 0 && (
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
