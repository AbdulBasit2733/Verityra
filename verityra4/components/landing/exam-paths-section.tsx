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
    <section id="courses" className="learn-paths">
      <h2 className="text-center">What are you preparing for?</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4">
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
              <ArrowUpRight aria-hidden />
              <Art name={`exam-${i}`} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
