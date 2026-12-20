import { heading, body } from "@/app/fonts"
import { ArrowUpRight, ArrowUp, Menu } from "lucide-react"
import Link from "next/link"
import { BRAND_CONFIG as brand } from "@/lib/brand"
import "./public.css"
import "./layout.css"
import "./pages.css"
const nav = [
  ["Courses", "/courses"],
  ["Test Series", "/tests"],
  ["Question Papers", "/question-papers"],
  ["Leaderboard", "/leaderboard"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
]
const columns = [
  [
    "Academics",
    ["Classes 8–10", "/courses"],
    ["Classes 11–12", "/courses"],
    ["NEET", "/tests?exam=NEET"],
    ["JEE Main & Advanced", "/tests?exam=JEE"],
  ],
  [
    "Test series",
    ["All test series", "/tests"],
    ["Free mock tests", "/tests?price=Free"],
    ["Leaderboard", "/leaderboard"],
    ["Student dashboard", "/student/dashboard"],
  ],
  [
    "Free resources",
    ["Question papers", "/question-papers"],
    ["How it works", "/#practice"],
    ["FAQs", "/faq"],
  ],
  [
    "Company",
    ["About Us", "/about"],
    ["Faculty", "/faculty"],
    ["Results", "/results"],
    ["Stories", "/#stories"],
  ],
  [
    "Contact",
    [brand.contact.phone, brand.contact.phoneHref],
    [brand.supportEmail, "mailto:" + brand.supportEmail],
    ["Admissions", "/contact"],
  ],
] as const
function Logo() {
  return <Link className="logo" aria-label="iZONE home" href="/" />
}
export function PublicShell({
  children,
  home = false,
  student = false,
}: {
  children: React.ReactNode
  home?: boolean
  student?: boolean
}) {
  const items = nav.map(([label, url]) => (
    <a key={url} href={url}>
      {label}
    </a>
  ))
  return (
    <div
      className={
        heading.variable +
        " " +
        body.variable +
        " iz-site " +
        (home ? "landing" : "inner")
      }
      data-izone=""
      id="home"
    >
      <header className="row">
        <Logo />
        <nav className="row" aria-label="Main">
          {items}
        </nav>
        <div className="row">
          {student ? (
            <Link href="/student/profile">Profile</Link>
          ) : (
            <Link href="/signin">Login</Link>
          )}
          <Link className="btn" href="/tests?price=Free">
            Start Free Test <ArrowUpRight />
          </Link>
          <details className="mobileNav">
            <summary aria-label="Menu">
              <Menu />
            </summary>
            <nav>{items}</nav>
          </details>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="columns">
          <div>
            <Logo />
            <p>
              Classroom coaching, mock tests and question papers for school
              boards, NEET and JEE.
            </p>
            <a className="link" href={brand.links.trainingAcademy}>
              Facebook · Training Academy <ArrowUpRight />
            </a>
          </div>
          {columns.map(([title, ...links]) => (
            <div key={title}>
              <h4>{title}</h4>
              {links.map(([text, url]) => (
                <a key={text} href={url}>
                  {text}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="legal row">
          <span>
            © {new Date().getFullYear()} {brand.companyName}. All rights
            reserved.
          </span>
          {["Privacy policy", "Terms and conditions", "Refund policy"].map(
            (x) => (
              <a
                key={x}
                href={
                  "mailto:" +
                  brand.supportEmail +
                  "?subject=" +
                  encodeURIComponent("Request for " + x)
                }
                title={"Request " + x + " by email"}
              >
                {x}
              </a>
            )
          )}
          <a href="#home" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
      </footer>
    </div>
  )
}
export function Crumbs({ page, detail }: { page: string; detail?: string }) {
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <Link href="/">Home</Link> /{" "}
      {detail ? (
        <>
          <Link href={page === "Test Series" ? "/tests" : "/question-papers"}>
            {page}
          </Link>{" "}
          / {detail}
        </>
      ) : (
        page
      )}
    </nav>
  )
}
