import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PublicShell, Crumbs } from "../common/public-shell"
import { Community, Contact } from "../landing/community"
import { Sections } from "../landing/sections"
import { Art } from "../ui/art"
import { categories } from "@/lib/public-learning"
const copy = {
  courses: [
    "Courses",
    "Choose your course.",
    "Find classroom coaching and practice tests for your next exam.",
    1,
  ],
  about: [
    "About Us",
    "About iZONE.",
    "Get to know our coaching centre in Chhatrapati Sambhajinagar.",
    4,
  ],
  contact: [
    "Contact & Admissions",
    "Contact & admissions.",
    "Talk to our team about classes, test series and enrolment.",
    14,
  ],
  faculty: [
    "Faculty",
    "Our teaching team.",
    "Explore subject areas and ask about upcoming batches.",
    9,
  ],
  results: [
    "Results",
    "Results and achievements.",
    "Explore published test rankings and track your own progress.",
    15,
  ],
  faq: [
    "FAQs",
    "How can we help?",
    "Find answers about registration, payments and mock exams.",
    13,
  ],
} as const
export function Institute({ page }: { page: keyof typeof copy }) {
  const [title, heading, subtitle, icon] = copy[page]
  return (
    <PublicShell>
      <section className="intro row spread">
        <div>
          <Crumbs page={title} />
          <h1>
            {heading.split(" ").slice(0, -1).join(" ")}{" "}
            <em>{heading.split(" ").at(-1)}</em>
          </h1>
          <p>{subtitle}</p>
        </div>
        <Art n={icon} />
      </section>
      {page === "courses" ? (
        <section className="tracks">
          {categories.map((c, i) => (
            <article key={c}>
              <Art n={i} />
              <div>
                <h3>{c}</h3>
                <p>
                  {
                    [
                      "Fractions, basic algebra and everyday science",
                      "Polynomials, geometry, motion and matter",
                      "CBSE, ICSE and Maharashtra board preparation",
                      "Physics, chemistry, mathematics and biology",
                      "Board revision and entrance exam practice",
                      "Biology, chemistry and physics for NEET-UG",
                      "Physics, chemistry and mathematics",
                      "Advanced problem solving across PCM",
                    ][i]
                  }
                </p>
                <Link
                  className="link"
                  href={
                    "/tests?" +
                    (i < 5 ? "class" : "exam") +
                    "=" +
                    encodeURIComponent(c)
                  }
                >
                  Explore tests <ArrowRight />
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : page === "contact" ? (
        <Contact />
      ) : page === "faculty" ? (
        <Community />
      ) : (
        <Sections only={page} />
      )}
      {page === "results" && (
        <section className="row pathways">
          <Link href="/leaderboard" className="btn">
            View leaderboard
          </Link>
          <Link className="btn outline" href="/student/evaluations">
            My evaluations
          </Link>
        </section>
      )}
      {page === "about" && <Sections only="practice" />}
      {page !== "contact" && page !== "faq" && (
        <section className="row spread lav pathways">
          <h3>Need help choosing a course?</h3>
          <Link className="btn" href="/contact">
            Talk to admissions <ArrowRight />
          </Link>
        </section>
      )}
    </PublicShell>
  )
}
