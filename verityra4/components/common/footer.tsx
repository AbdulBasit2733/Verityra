import Image from "next/image"
import Link from "next/link"
import {
  BRAND_CONFIG as brand,
  getCopyrightText,
  getSupportMailto,
} from "@/lib/brand"
const groups = [
  [
    "Academics",
    ["Classes 8–10", "/#courses"],
    ["Classes 11–12", "/#courses"],
    ["NEET", "/tests?category=NEET"],
    ["JEE Main & Advanced", "/tests?category=JEE"],
  ],
  [
    "Test series",
    ["School exams", "/tests?category=SCHOOL"],
    ["Board exams", "/tests?category=BOARDS"],
    ["NEET series", "/tests?category=NEET"],
    ["JEE series", "/tests?category=JEE"],
  ],
  [
    "Free resources",
    ["Mock tests", "/tests?pricing=FREE"],
    ["Question papers", "/question-papers"],
    ["Leaderboard", "/leaderboard"],
  ],
  [
    "Company",
    ["About Us", "/#about"],
    ["Our faculty", "/#faculty"],
    ["Results", "/#results"],
    ["Admissions", "/#contact"],
  ],
  [
    "Contact",
    [brand.contact.phone, brand.contact.phoneHref],
    [brand.supportEmail, getSupportMailto()],
    ["Contact iZONE", "/#contact"],
  ],
] as const
export function Footer() {
  return (
    <footer className="bg-foreground text-blue-100">
      <div className="wrap">
        <div className="grid items-start gap-1 py-8 md:grid-cols-3 md:gap-6 md:py-12 xl:grid-cols-[1.55fr_1fr_1fr_1fr_.85fr_1.25fr]">
          <div>
            <Link href="/">
              <Image
                src={brand.logo}
                width={150}
                height={60}
                alt={brand.name}
                className="rounded-xl bg-white p-1"
              />
            </Link>
            <p className="my-5 max-w-64">
              Coaching and exam practice for Classes 8–12, NEET and JEE.
            </p>
          </div>
          {groups.map(([title, ...links]) => (
            <div key={title}>
              <details className="border-t border-white/20 py-1 md:hidden">
                <summary className="flex min-h-11 items-center justify-between font-bold text-white">
                  {title}
                </summary>
                <div className="grid">
                  {links.map(([name, url]) => (
                    <Link
                      className="flex min-h-11 items-center"
                      key={name}
                      href={url}
                    >
                      {name}
                    </Link>
                  ))}
                </div>
              </details>
              <div className="hidden content-start gap-3 md:grid">
                <strong className="mb-2 text-white">{title}</strong>
                {links.map(([name, url]) => (
                  <Link key={name} href={url}>
                    {name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-5 border-t border-white/20 py-6 text-sm">
          <span>{getCopyrightText()}</span>
          <span>
            Privacy policy · Terms and conditions · Refund policy (pending)
          </span>
        </div>
      </div>
    </footer>
  )
}
