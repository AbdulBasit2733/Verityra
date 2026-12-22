import { prisma } from "@/lib/prisma"

import {
  buildCatalogItems,
  type SeriesRecord,
  type TestRecord,
} from "@/lib/test-catalog-projection"
import { DEMO_SERIES, DEMO_STANDALONE_TESTS } from "@/lib/test-catalog-demo"

const testSelect = {
  id: true,
  title: true,
  slug: true,
  subject: true,
  description: true,
  price: true,
  isStandalone: true,
  maxMarks: true,
  durationMinutes: true,
  maxAttempts: true,
  studentInstructions: true,
  createdAt: true,
} as const

export async function publicCatalog() {
  let seriesList: SeriesRecord[] = []
  let standaloneTests: TestRecord[] = []

  try {
    ;[seriesList, standaloneTests] = await Promise.all([
      prisma.testSeries.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          price: true,
          bundlePrice: true,
          type: true,
          standard: true,
          stream: true,
          badge: true,
          maxMarks: true,
          durationMinutes: true,
          maxAttempts: true,
          studentInstructions: true,
          createdAt: true,
          tests: {
            where: { isPublished: true },
            orderBy: { order: "asc" },
            select: testSelect,
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.test.findMany({
        where: { isPublished: true, testSeriesId: null },
        select: testSelect,
        orderBy: { createdAt: "desc" },
      }),
    ])
  } catch (error) {
    console.error(
      "[TestsCatalogPage] Database query error, catalog unavailable:",
      error
    )
  }

  const demo = !seriesList.length && !standaloneTests.length
  return {
    demo,
    items: buildCatalogItems(
      demo ? DEMO_SERIES : seriesList,
      demo ? DEMO_STANDALONE_TESTS : standaloneTests
    ),
  }
}
