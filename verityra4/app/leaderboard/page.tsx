import { LibraryHeading } from "@/components/common/library-heading"
import { getCachedLeaderboardBoards } from "@/lib/cache"
import { LeaderboardClient } from "@/components/leaderboard-client"

// Enable ISR with 5-minute revalidation (matches cache TTL)
export const metadata = { title: "Student leaderboard | iZONE" }
export const revalidate = 300

export default async function LeaderboardPage() {
  const boards = await getCachedLeaderboardBoards()

  const uniqueSeriesCount = new Set(
    boards.testSeriesRankings.map((r) => r.testSeriesId)
  ).size
  const uniqueSubjectTestCount = new Set(
    boards.subjectTestRankings.map((r) => r.testId ?? r.title)
  ).size

  return (
    <main className="min-h-screen">
      <LibraryHeading page="rankings">
        Compare published scores across {uniqueSeriesCount} test series and{" "}
        {uniqueSubjectTestCount} subject{" "}
        {uniqueSubjectTestCount === 1 ? "test" : "tests"}.
      </LibraryHeading>
      <div className="wrap library-page rankings-library">
        <LeaderboardClient boards={boards} />
      </div>
    </main>
  )
}
