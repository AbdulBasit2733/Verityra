import { LibraryHeading } from "@/components/common/library-heading"
import { Suspense } from "react"
import { prisma, isDatabaseConnected } from "@/lib/prisma"
import { QuestionPaperLibrary } from "@/components/question-paper-library"
import {
  DEMO_QUESTION_PAPERS,
  QuestionPaperItem,
} from "@/lib/mock-question-papers"

export const metadata = { title: "Practice question papers | iZONE" }
export const revalidate = 300

export default async function QuestionPapersPage() {
  let papers: QuestionPaperItem[] = []

  if (await isDatabaseConnected()) {
    try {
      const records = await prisma.questionPaper.findMany({
        where: { isPublished: true },
        include: {
          testSeries: {
            select: { id: true, title: true, standard: true, type: true },
          },
        },
        orderBy: { createdAt: "desc" },
      })

      if (records && records.length > 0) {
        papers = records.map((paper) => ({
          id: paper.id,
          title: paper.title,
          description: paper.description,
          category: paper.category,
          standard: paper.testSeries?.standard,
          subject: paper.subject,
          year: paper.year,
          maxMarks: paper.maxMarks,
          durationMinutes: paper.durationMinutes,
          fileUrl: paper.fileUrl,
          fileSizeBytes: paper.fileSizeBytes,
          isPublished: paper.isPublished,
          downloadsCount: paper.downloadsCount || 0,
          testSeriesId: paper.testSeriesId || null,
          testSeriesTitle: paper.testSeries?.title || null,
          createdAt: paper.createdAt
            ? new Date(paper.createdAt).toISOString()
            : new Date().toISOString(),
        }))
      }
    } catch (err) {
      console.error("[QUESTION PAPERS QUERY ERROR]", err)
    }
  }

  // Fallback demo papers if database has not been populated
  const demo = papers.length === 0
  if (demo) {
    papers = DEMO_QUESTION_PAPERS.filter((p) => p.isPublished)
  }

  return (
    <main className="min-h-screen">
      <LibraryHeading page="papers">
        Find a paper by class, subject or year. Preview the questions before you
        download.
      </LibraryHeading>
      <div className="wrap library-page papers-library">
        {demo && (
          <p role="status" className="mb-6 rounded-xl bg-secondary p-4">
            Showing sample papers. Live listings are currently unavailable.
          </p>
        )}
        <Suspense fallback={<p>Loading papers...</p>}>
          <QuestionPaperLibrary papers={papers} />
        </Suspense>
      </div>
    </main>
  )
}
