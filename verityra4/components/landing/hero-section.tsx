import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Languages,
  Microscope,
  PenLine,
  Repeat2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { BRAND_CONFIG } from "@/lib/brand"

const highlights = [
  {
    icon: GraduationCap,
    value: "Jr. KG–XII",
    label: "Boards, NEET, JEE & more",
  },
  { icon: BookOpen, value: "Free & Paid", label: "Test series & papers" },
  { icon: Repeat2, value: "3", label: "attempts per test series" },
]

const exams = [
  { icon: BookOpenCheck, label: "CBSE · ICSE · State Board" },
  { icon: Atom, label: "JEE (Main & Adv)" },
  { icon: Microscope, label: "NEET-UG" },
  { icon: Award, label: "Olympiads & NTSE" },
  { icon: Languages, label: "UGC NET & English Grammar" },
]

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-[var(--hero-surface)] text-[var(--hero-foreground)]">
      <div className="landing-width grid items-center gap-10 py-12 sm:py-16 lg:min-h-[min(760px,calc(100dvh-76px))] lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:py-14">
        <div className="py-2 lg:py-8">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-blue-200">
            <span className="h-2 w-2 rounded-full bg-[#2A6AED]" />
            Online learning &amp; exam practice
          </p>
          <h1 className="mt-5 max-w-3xl font-heading text-[clamp(2.75rem,5.4vw,5.25rem)] leading-[0.98] font-extrabold tracking-[-0.055em] text-white">
            Practice like it’s exam day.
            <span className="mt-2 block text-[#8DB5FF]">
              Excel in Boards, NEET &amp; JEE.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--hero-muted)] sm:text-lg sm:leading-8">
            Online free &amp; paid test series and question papers by{" "}
            {BRAND_CONFIG.instituteName}. From Jr. KG–XII school boards (CBSE,
            ICSE &amp; State Board) to NEET-UG, JEE, Olympiads, NTSE, UGC NET,
            and English Grammar — write on paper, upload, and get question-wise
            feedback.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/tests">
              <Button className="h-12 w-full rounded-md bg-[var(--hero-accent)] px-6 text-base font-bold text-[var(--hero-foreground)] shadow-sm hover:brightness-90 sm:w-auto">
                Explore test series
                <ArrowRight aria-hidden="true" className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/question-papers">
              <Button
                variant="outline"
                className="h-12 w-full rounded-md border-white/30 bg-white/5 px-6 text-base font-bold text-white hover:border-white/60 hover:bg-white/10 sm:w-auto"
              >
                <BookOpen
                  aria-hidden="true"
                  className="mr-2 h-5 w-5 text-[#8DB5FF]"
                />
                Question papers
              </Button>
            </Link>
          </div>

          <ul className="mt-9 grid grid-cols-1 border-y border-white/15 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, value, label }) => (
              <li
                key={label}
                className="flex items-center gap-3 border-b border-white/15 py-4 last:border-b-0 sm:border-r sm:border-b-0 sm:px-4 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-white/10 text-[#8DB5FF]">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-heading text-lg leading-tight font-extrabold text-white">
                    {value}
                  </span>
                  <span className="mt-1 block text-xs leading-5 font-medium text-[var(--hero-muted)]">
                    {label}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative min-w-0">
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-sm bg-[#162032] sm:aspect-[1.15/1] lg:aspect-[0.96/1]">
            <Image
              src="/images/hero-img1.png"
              alt="Students preparing for school and competitive examinations"
              width={1300}
              height={1040}
              priority
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="h-full w-full object-cover object-[68%_center]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/75 via-transparent to-transparent"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <PenLine
                  aria-hidden="true"
                  className="h-4 w-4 text-[#8DB5FF]"
                />
                Write. Upload. Improve.
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2
                  aria-hidden="true"
                  className="h-4 w-4 text-[#8DB5FF]"
                />
                {BRAND_CONFIG.contact.rating}★ rated institute
              </span>
            </figcaption>
          </div>
        </figure>
      </div>

      <div className="border-t border-white/15">
        <div className="landing-width flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-5">
          <span className="shrink-0 text-xs font-semibold tracking-[0.12em] text-slate-300 uppercase">
            Streams covered
          </span>
          <ul className="flex flex-wrap items-center gap-2">
            {exams.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-sm border border-white/20 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-100"
              >
                <Icon
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#8DB5FF]"
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
