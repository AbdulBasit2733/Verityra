import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { paths } from "@/lib/learn-paths"
import { Art } from "./art"
const tiles = [
  "sky",
  "sand",
  "periwinkle",
  "mint",
  "sand",
  "mint",
  "sky",
  "periwinkle",
] as const
export function ExamPathsSection() {
  return (
    <section
      id="courses"
      className="learn-paths wrap"
      aria-labelledby="courses-title"
    >
      <h2 id="courses-title" className="text-center">
        What are you{" "}
        <span>
          preparing for?
          <svg
            aria-hidden="true"
            viewBox="0 0 42 42"
            fill="none"
            stroke="var(--gold)"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="M5 19 8 5M16 25 30 11M23 36l15-3" />
          </svg>
        </span>
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4">
        {paths.map(([name, query], i) => {
          const background = "var(--tile-" + tiles[i] + ")"
          return (
            <Link
              prefetch={false}
              key={name}
              href={"/tests?" + query}
              style={{ background }}
            >
              <h3>
                {name === "JEE Advanced" ? (
                  <>
                    JEE
                    <br />
                    Advanced
                  </>
                ) : (
                  name
                )}
              </h3>
              <span className="path-arrow" aria-hidden="true">
                <ArrowUpRight />
              </span>
              <Art name={`exam-${i}`} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
