import { ExamPathsSection } from "@/components/landing/exam-paths-section"
import { HeroSection } from "@/components/landing/hero-section"
import { InstituteHighlightsSection } from "@/components/landing/institute-highlights-section"
import { PreparationSection } from "@/components/landing/preparation-section"
import { ProgressSection } from "@/components/landing/progress-section"
import { FeaturedTests } from "@/components/landing/featured-tests-section"
import { Community } from "@/components/landing/community"
import { publicCatalog } from "@/lib/public-catalog"
export const revalidate = 300
export default async function HomePage() {
  const { items, demo } = await publicCatalog()
  return (
    <main id="main-content" data-page="home">
      <HeroSection />
      <ExamPathsSection />
      <FeaturedTests items={items} demo={demo} />
      <PreparationSection />
      <ProgressSection />
      <InstituteHighlightsSection />
      <Community />
    </main>
  )
}
