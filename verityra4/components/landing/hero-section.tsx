import Link from "next/link"
import { Students, artUrl, phoneArtUrl } from "./art"
export function HeroSection() {
  return (
    <section className="learn-hero">
      <link
        rel="preload"
        as="image"
        href={phoneArtUrl}
        media="(max-width: 600px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href={artUrl}
        media="(width > 600px)"
        fetchPriority="high"
      />
      <div className="learn-copy">
        <p className="kicker">Classes 8–12　•　NEET　•　JEE</p>
        <h1>
          Big dreams.<span>Better preparation.</span>
        </h1>
        <svg aria-hidden viewBox="0 0 566 28" className="stroke-gold">
          <path
            fill="currentColor"
            d="M2 24C33 6 452 -11 555 15Q579 26 547 21L463 15Q510 16 535 17C368 1 139 15 13 27Q-1 28 2 24"
          />
        </svg>
        <p className="intro">
          Build confidence with expert coaching, exam-style mock tests and
          subject-wise practice papers.
        </p>
        <div className="flex flex-wrap gap-3 md:gap-4">
          <Link href="/tests?pricing=FREE" className="action">
            Start Practising
          </Link>
          <Link href="/tests" className="action quiet">
            Explore Test Series
          </Link>
        </div>
      </div>
      <Students />
    </section>
  )
}
