import type { TestCatalogItem } from "../components/test-catalog-client"
export const exams = {
  SCHOOL_BOARDS: "School boards",
  NEET: "NEET-UG",
  SCHOOL: "School",
  BOARDS: "Board exams",
  JEE_MAIN: "JEE Main",
  JEE_ADVANCED: "JEE Advanced",
  JEE: "JEE Main and Advanced",
  FOUNDATION_OLYMPIADS: "Foundation and Olympiads",
  UGC_NET_ENGLISH: "UGC NET and English grammar",
}
export type Facet = {
  standard: string
  categories: string[]
  subjects: string[]
}
export function facet(item: TestCatalogItem): Facet {
  const categoryText =
    `${item.title} ${item.description} ${item.standard || ""} ${item.stream || ""} ${item.parentSeriesTitle || ""}`.toLowerCase()

  const categories = Object.keys(exams).filter((categoryFilter) => {
    return (
      (categoryFilter === "SCHOOL_BOARDS" &&
        (categoryText.includes("cbse") ||
          categoryText.includes("icse") ||
          categoryText.includes("isc") ||
          categoryText.includes("state board") ||
          categoryText.includes("class ") ||
          categoryText.includes("10th") ||
          categoryText.includes("12th") ||
          categoryText.includes("board") ||
          categoryText.includes("kg") ||
          categoryText.includes("primary"))) ||
      (categoryFilter === "NEET" &&
        (categoryText.includes("neet") ||
          categoryText.includes("biology") ||
          categoryText.includes("medical"))) ||
      (categoryFilter === "SCHOOL" &&
        Boolean(item.standard || categoryText.includes("class "))) ||
      (categoryFilter === "BOARDS" &&
        /\b(boards?|cbse|icse|isc)\b/.test(categoryText)) ||
      (categoryFilter === "JEE_MAIN" &&
        /jee[ -]*mains?\b/.test(categoryText)) ||
      (categoryFilter === "JEE_ADVANCED" &&
        /jee[ -]*(?:mains? (?:and|&) )?adv(?:anced)?\b/.test(categoryText)) ||
      (categoryFilter === "JEE" &&
        (categoryText.includes("jee") || categoryText.includes("iit"))) ||
      (categoryFilter === "FOUNDATION_OLYMPIADS" &&
        (categoryText.includes("foundation") ||
          categoryText.includes("olympiad") ||
          categoryText.includes("ntse"))) ||
      (categoryFilter === "UGC_NET_ENGLISH" &&
        (categoryText.includes("ugc") ||
          categoryText.includes("net") ||
          categoryText.includes("english") ||
          categoryText.includes("grammar")))
    )
  })
  return {
    standard:
      item.standard
        ?.trim()
        .replace(/^(?:class\s*)?(8|9|10|11|12)(?:th)?$/i, "$1") || "",
    categories,
    subjects: [
      ...new Set(
        [item.subject, ...(item.includedSubjects || [])]
          .map((s) => s?.trim() || "")
          .filter((s) => s && s !== "All Subjects")
      ),
    ],
  }
}
export function options(rows: Facet[], standard = "", category = "") {
  const byClass = rows.filter((f) => !standard || f.standard === standard)
  const scoped = byClass.filter(
    (f) => !category || f.categories.includes(category)
  )
  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "en", { numeric: true })
    )
  return {
    standards: unique(rows.map((f) => f.standard)),
    categories: unique(byClass.flatMap((f) => f.categories)),
    subjects: unique(scoped.flatMap((f) => f.subjects)),
  }
}
