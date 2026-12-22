import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { paths } from "@/lib/learn-paths"
import { Art } from "./art"
const tiles = [
  ["#dcf3fe", 239, 807],
  ["#fff1c9", 606, 807],
  ["#d8e3fd", 976, 807],
  ["#dbfaeb", 1344, 807],
  ["#fff1c9", 243, 996],
  ["#dbfaeb", 606, 996],
  ["#dcf3fe", 965, 996],
  ["#d8e3fd", 1342, 996],
] as const
export function ExamPathsSection() {
  return (
    <section id="courses" className="learn-paths">
      <h2 className="text-center">What are you preparing for?</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {paths.map(([name, query], i) => {
          const [background, x, y] = tiles[i]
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
              <Art box={[x, y, 143, 140]} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
