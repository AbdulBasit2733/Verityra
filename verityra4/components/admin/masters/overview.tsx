import Link from "next/link"
import { ArrowRight, School, GraduationCap, BookOpen } from "lucide-react"
import { sections, type Section, masters } from "@/lib/admin/model"
export function Masters({ counts }: { counts: number[] }) {
  return (
    <>
      <div className="heading">
        <h1>Academic masters</h1>
        <p>
          Manage the academic options used to organise your tests and papers.
        </p>
      </div>
      <div className="masterCards">
        {[School, GraduationCap, BookOpen].map((Icon, i) => (
          <Link
            className="panel stack"
            key={i}
            href={"/admin/masters/" + masters[i]}
          >
            <span className="tile">
              <Icon />
            </span>
            <strong>{sections[masters[i] as Section]}</strong>
            <p>
              {
                [
                  "School boards and curricula",
                  "Classes and display order",
                  "Subjects across all exams",
                ][i]
              }
            </p>
            <span className="line">
              {counts[i]} records
              <ArrowRight />
            </span>
          </Link>
        ))}
      </div>
    </>
  )
}
