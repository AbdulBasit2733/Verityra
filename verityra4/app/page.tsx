import Link from "next/link"
import { PublicShell } from "@/components/common/public-shell"
import { Sections } from "@/components/landing/sections"
import { Contact } from "@/components/landing/community"
import { Catalog } from "@/components/shared/catalog"
import { courses, preview } from "@/lib/public-learning-data"
import { categories } from "@/lib/public-learning"
import { Art } from "@/components/ui/art"
import Image from "next/image"
import {
  ArrowRight,
  GraduationCap,
  ClipboardList,
  BookOpen,
  ChevronDown,
} from "lucide-react"
export const dynamic = "force-dynamic"
export default async function Home() {
  const list = await courses().catch(() => null)
  return (
    <PublicShell home>
      <div className="hero">
        <div className="splash">
          <div>
            <div className="eyebrow">Classes 8–12　 •　 NEET　 •　 JEE</div>
            <h1>
              Your exam.
              <br />
              Your preparation.
              <br />
              <em>Your progress.</em>
            </h1>
            <p>
              Prepare with expert coaching, exam-style mock tests and practice
              papers. Build confidence with every attempt.
            </p>
            <div className="row">
              <Link className="btn" href="/tests?price=Free">
                Take a Free Mock Test
              </Link>
              <a className="btn outline" href="#series">
                Explore Test Series
              </a>
            </div>
          </div>
          <div className="still">
            <Image
              src="/izone/mock-exam.png"
              alt=""
              width={1254}
              height={1254}
              priority
              unoptimized
            />
            <div className="score">
              Mock score
              <strong>
                86<small>/100</small>
              </strong>
              <svg viewBox="0 0 200 68">
                <path
                  d="M3 64Q28 57 38 49T65 46T98 36T133 30T164 19T194 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <circle cx="194" cy="5" r="5" fill="currentColor" />
              </svg>
            </div>
          </div>
        </div>
        <form className="finder row" action="/tests">
          {[GraduationCap, ClipboardList, BookOpen].map((Icon, i) => {
            const n = ["class", "exam", "subject"][i]
            return (
              <label key={n} className="row">
                <Icon />
                <select name={n} aria-label={n}>
                  <option value="">Select your {n}</option>
                  {[
                    categories.slice(0, 5),
                    ["School", "Boards", "NEET", "JEE Main", "JEE Advanced"],
                    Array.from(new Set(list?.map((t) => t.subject))),
                  ][i].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown />
              </label>
            )
          })}
          <button className="btn">
            Find Tests <ArrowRight />
          </button>
        </form>
      </div>
      <section className="center categories" id="courses">
        <div className="eyebrow">Exam categories</div>
        <h2>
          What are you <em>preparing for?</em>
        </h2>
        <div className="cats">
          {categories.map((x, i) => (
            <a
              key={x}
              href={
                "/tests?" +
                (i < 5 ? "class" : "exam") +
                "=" +
                encodeURIComponent(x)
              }
            >
              <Art n={i} />
              {x}
            </a>
          ))}
        </div>
      </section>
      {list ? (
        <Catalog items={list} home preview={preview} />
      ) : (
        <section id="series">
          Test series unavailable. <Link href="/tests">Try again</Link>
        </section>
      )}
      <Sections />
      <Contact />
    </PublicShell>
  )
}
