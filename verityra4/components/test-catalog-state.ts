"use client"

import * as React from "react"
import type { TestCatalogItem } from "./test-catalog-client"
import {
  entryPrice,
  matchesCatalogFormat,
  matchesCatalogPricing,
  type CatalogFormat,
  type CatalogPricing,
} from "@/lib/test-catalog-projection"

import { useSearchParams } from "next/navigation"
import { facet, options, exams } from "@/lib/catalog-facets"
export const sorts = {
  NEWEST: "Newest first",
  PRICE_ASC: "Lowest price",
  PRICE_DESC: "Highest price",
  MARKS_DESC: "Most marks",
  DURATION_DESC: "Longest duration",
}
export function useTestCatalogState(items: TestCatalogItem[]) {
  const live = useSearchParams()
  const [draft, setDraft] = React.useState<URLSearchParams | null>(null)
  const params = draft ?? live
  const [pageSize, setPageSize] = React.useState(6)
  const rows = React.useMemo(() => items.map(facet), [items])
  const valid = (key: string, values: string[]) => {
    const v = params.get(key) || ""
    return values.includes(v) ? v : ""
  }
  const rawStandard = params.get("standard") || ""
  const standard = rawStandard.replace(
    /^(?:class\s*)?(8|9|10|11|12)(?:th)?$/i,
    "$1"
  )
  const category = valid("category", Object.keys(exams))
  const choices = options(rows, standard, category)
  const subject = valid(
    "subject",
    rows.flatMap((r) => r.subjects)
  )
  const pricingFilter = (valid("pricing", ["FREE", "PAID"]) ||
    "ALL") as CatalogPricing
  const formatFilter = (valid("format", ["SINGLE", "BUNDLE"]) ||
    "ALL") as CatalogFormat
  const sortBy = valid("sort", Object.keys(sorts)) || "NEWEST"
  const searchQuery = params.get("q") || ""
  const currentPage = Math.max(1, Math.floor(Number(params.get("page")) || 1))
  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    next.delete("page")
    if (key === "standard") next.delete("category")
    if (key === "standard" || key === "category") next.delete("subject")
    if (
      !value ||
      (key === "page" && value === "1") ||
      (key === "sort" && value === "NEWEST")
    )
      next.delete(key)
    else next.set(key, value)
    if (draft) {
      setDraft(next)
      return
    }
    const method = key === "q" ? "replaceState" : "pushState"
    window.history[method](null, "", next.size ? "/tests?" + next : "/tests")
  }
  const nonFormatMatches = React.useMemo(
    () =>
      items.filter((item, index) => {
        const row = rows[index]
        if (
          (standard && row.standard !== standard) ||
          (category && !row.categories.includes(category)) ||
          (subject && !row.subjects.includes(subject))
        )
          return false
        const text =
          `${item.title} ${item.description} ${item.slug} ${item.standard || ""} ${item.stream || ""} ${item.subject || ""} ${item.parentSeriesTitle || ""} ${(item.includedSubjects || []).join(" ")} ${item.studentInstructions || ""}`.toLowerCase()

        return (
          matchesCatalogPricing(item, pricingFilter) &&
          text.includes(searchQuery.toLowerCase().trim())
        )
      }),
    [items, rows, standard, category, subject, pricingFilter, searchQuery]
  )
  const formatCounts = React.useMemo(
    () => ({
      all: nonFormatMatches.length,
      bundle: nonFormatMatches.filter((i) => matchesCatalogFormat(i, "BUNDLE"))
        .length,
      single: nonFormatMatches.filter((i) => matchesCatalogFormat(i, "SINGLE"))
        .length,
    }),
    [nonFormatMatches]
  )

  const filteredItems = React.useMemo(() => {
    const result = nonFormatMatches.filter((item) =>
      matchesCatalogFormat(item, formatFilter)
    )
    return [...result].sort((a, b) => {
      if (sortBy === "PRICE_ASC") return entryPrice(a) - entryPrice(b)
      if (sortBy === "PRICE_DESC") return entryPrice(b) - entryPrice(a)
      if (sortBy === "MARKS_DESC") return b.maxMarks - a.maxMarks
      if (sortBy === "DURATION_DESC")
        return b.durationMinutes - a.durationMinutes
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      )
    })
  }, [nonFormatMatches, formatFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize))
  const effectivePage = Math.min(currentPage, totalPages)

  const pageItems = React.useMemo(
    () =>
      filteredItems.slice(
        (effectivePage - 1) * pageSize,
        effectivePage * pageSize
      ),
    [filteredItems, effectivePage, pageSize]
  )

  return {
    searchQuery,
    standard,
    category,
    subject,
    choices,
    formatFilter,
    pricingFilter,
    sortBy,
    formatCounts,
    update,
    pageItems,
    totalPages,
    currentPage: effectivePage,
    pageSize,
    setPageSize,
    total: filteredItems.length,
    query: live.size ? "?" + live.toString() : "",
    begin: () => setDraft(new URLSearchParams(live.toString())),
    cancel: () => setDraft(null),
    apply: () => {
      if (draft)
        window.history.pushState(
          null,
          "",
          draft.size ? "/tests?" + draft : "/tests"
        )
      setDraft(null)
    },
    reset: () =>
      draft
        ? setDraft(new URLSearchParams())
        : window.history.pushState(null, "", "/tests"),
    active: [
      standard,
      category,
      subject,
      formatFilter !== "ALL",
      pricingFilter !== "ALL",
    ].filter(Boolean).length,
  }
}
export type CatalogState = ReturnType<typeof useTestCatalogState>
