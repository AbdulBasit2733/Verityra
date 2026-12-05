import { BookOpen, Layers, ShieldCheck, Trophy } from "lucide-react"
import { getCachedLeaderboardBoards } from "@/lib/cache"
import { LeaderboardClient } from "@/components/leaderboard-client"
import { Badge } from "@/components/ui/badge"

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
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        <section className="border-b border-sidebar-border bg-sidebar text-sidebar-foreground">
          <div className="mx-auto max-w-screen-2xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1.5 rounded-sm px-3 py-1 font-semibold">
                <Trophy className="size-3.5" aria-hidden />
                The standings
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="size-3.5 text-primary" aria-hidden />
                Verified published results
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="mb-3 font-mono text-xs font-medium tracking-[0.18em] text-primary uppercase">
                  i Zone · Student rankings
                </p>
                <h1 className="font-heading text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-6xl">
                  The work shows.
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  See how students are performing across complete test series and subject tests. Every place is earned through published results.
                </p>
              </div>

              <dl className="grid w-full max-w-xl grid-cols-2 border-y border-sidebar-border sm:border sm:divide-x sm:divide-sidebar-border lg:w-auto lg:min-w-[26rem]">
                <div className="flex items-center gap-3 py-4 pr-4 sm:px-5">
                  <Layers className="size-5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted-foreground">Test series</dt>
                    <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">{uniqueSeriesCount}</dd>
                  </div>
                </div>
                <div className="flex items-center gap-3 border-l border-sidebar-border py-4 pl-4 sm:px-5">
                  <BookOpen className="size-5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted-foreground">Subject tests</dt>
                    <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">{uniqueSubjectTestCount}</dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <LeaderboardClient boards={boards} />
        </section>
      </main>
    </div>
  )
}
