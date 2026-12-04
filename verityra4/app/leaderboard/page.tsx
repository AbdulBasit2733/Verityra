import { BookOpen, Layers, Trophy } from "lucide-react"
import { getCachedLeaderboardBoards } from "@/lib/cache"
import { LeaderboardClient } from "@/components/leaderboard-client"
import { Badge } from "@/components/ui/badge"
import { BRAND_CONFIG } from "@/lib/brand"

// Enable ISR with 5-minute revalidation (matches cache TTL)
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
    <div className="flex min-h-screen flex-col bg-[#F1F6FF]/60 dark:bg-background">
      <main className="flex-1">
        {/* Hero Header Section matching /question-papers */}
        <section className="relative overflow-x-clip border-b border-[#DCE7FA] bg-gradient-to-br from-white via-[#F1F6FF] to-[#E4F0FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 dark:border-border dark:from-background dark:via-background dark:to-muted/40">
          <div className="relative mx-auto max-w-7xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-sm border border-[#BFD5FA] bg-white px-3 py-1 text-xs font-semibold text-[#145DEB] shadow-xs dark:border-border dark:bg-card dark:text-primary">
                <Trophy className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {BRAND_CONFIG.name} Leaderboard
              </Badge>
              <Badge
                variant="outline"
                className="rounded-sm border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                Verified Results
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#071B3A] sm:text-5xl dark:text-foreground">
                  Student Leaderboard
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base dark:text-muted-foreground">
                  Explore top-performing students across educational boards,
                  complete test series, and individual subject tests.
                </p>
              </div>

              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-2 divide-x divide-[#DCE7FA] rounded-md border border-[#DCE7FA] bg-white lg:col-span-4 dark:divide-border dark:border-border dark:bg-card">
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#F1F6FF] text-[#145DEB] dark:bg-primary/10 dark:text-primary">
                    <Layers className="h-4.5 w-4.5" aria-hidden />
                  </div>
                  <div>
                    <p className="text-xl leading-none font-black text-[#071B3A] tabular-nums dark:text-foreground">
                      {uniqueSeriesCount}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-muted-foreground">
                      Test Series
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <BookOpen className="h-4.5 w-4.5" aria-hidden />
                  </div>
                  <div>
                    <p className="text-xl leading-none font-black text-[#071B3A] tabular-nums dark:text-foreground">
                      {uniqueSubjectTestCount}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-muted-foreground">
                      Subject Tests
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Leaderboard Workspace Section */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <LeaderboardClient boards={boards} />
        </section>
      </main>
    </div>
  )
}
