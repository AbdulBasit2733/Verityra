import { PublicShell, Crumbs } from "@/components/common/public-shell"
import { Catalog, type Query } from "@/components/shared/catalog"
import { courses, preview } from "@/lib/public-learning-data"
import { Art } from "@/components/ui/art"
export const metadata = { title: "Test Series | iZONE" }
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
          <Crumbs page="Test Series" />
          <h1>
            Test <em>Series</em>
          </h1>
          <p>Compare mock tests by exam, subject and price.</p>
        </div>
        <Art n={9} />
      </section>
      <Catalog query={query} preview={preview} items={await courses()} />
    </PublicShell>
  )
}
