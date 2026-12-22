import { BookOpen, Layers } from "lucide-react"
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
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        <section className="border-b border-border bg-sidebar text-sidebar-foreground">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <h1 className="font-heading text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-6xl">
                  Leaderboard
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Compare published results for complete series and individual
                  subjects.
                </p>
              </div>

              <dl className="grid w-full max-w-xl grid-cols-2 border-y border-border sm:divide-x sm:divide-border sm:border lg:w-auto lg:min-w-[26rem]">
                <div className="relative py-4 pr-4 sm:px-5">
                  <dt className="pl-8 text-xs text-muted-foreground">
                    <Layers
                      className="absolute top-1/2 size-5 -translate-x-8 -translate-y-1/2 text-primary"
                      aria-hidden
                    />
                    Test series
                  </dt>
                  <dd className="mt-1 pl-8 font-mono text-2xl font-bold tabular-nums">
                    {uniqueSeriesCount}
                  </dd>
                </div>
                <div className="relative border-l border-border py-4 pl-4 sm:px-5">
                  <dt className="pl-8 text-xs text-muted-foreground">
                    <BookOpen
                      className="absolute top-1/2 size-5 -translate-x-8 -translate-y-1/2 text-primary"
                      aria-hidden
                    />
                    Subject tests
                  </dt>
                  <dd className="mt-1 pl-8 font-mono text-2xl font-bold tabular-nums">
                    {uniqueSubjectTestCount}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <LeaderboardClient boards={boards} />
        </section>
      </main>
    </div>
  )
}
