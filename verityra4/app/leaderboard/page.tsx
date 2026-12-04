import { getCachedLeaderboardBoards } from "@/lib/cache"
import { LeaderboardClient } from "@/components/leaderboard-client"

// Enable ISR with 5-minute revalidation (matches cache TTL)
export const revalidate = 300

export default async function LeaderboardPage() {
  const boards = await getCachedLeaderboardBoards()

  return (
    <main className="min-h-screen bg-background">
      <LeaderboardClient boards={boards} />
    </main>
  )
}
