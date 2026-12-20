import { PublicShell, Crumbs } from "@/components/common/public-shell"
import { Catalog, type Query } from "@/components/shared/catalog"
import { papers, preview } from "@/lib/public-learning-data"
import { Art } from "@/components/ui/art"
export const metadata = { title: "Question Papers | iZONE" }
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
          <Crumbs page="Question Papers" />
          <h1>
            Question <em>Papers</em>
          </h1>
          <p>
            Find a paper for your class or entrance exam and practise at your
            own pace.
          </p>
        </div>
        <Art n={10} />
      </section>
      <Catalog query={query} preview={preview} papers={await papers()} />
    </PublicShell>
  )
}
