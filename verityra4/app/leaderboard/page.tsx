import { PublicShell, Crumbs } from "@/components/common/public-shell"
import { Catalog, type Query } from "@/components/shared/catalog"
import { standings, preview } from "@/lib/public-learning-data"
import { Art } from "@/components/ui/art"
export const metadata = { title: "Leaderboard | iZONE" }
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const query = await searchParams
  return (
    <PublicShell>
      <section className="intro row spread">
        <div>
          <Crumbs page="Leaderboard" />
          <h1>
            Leader<em>board</em>
          </h1>
          <p>
            Explore student scores across full test series and individual
            subjects.
          </p>
        </div>
        <Art n={12} />
      </section>
      <Catalog query={query} preview={preview} ranks={await standings()} />
    </PublicShell>
  )
}
