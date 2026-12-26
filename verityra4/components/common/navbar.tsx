"use client"
import Image from "next/image"
import Link from "next/link"
import { PublicAccountMenu } from "./public-account-menu"
import { useState, useEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  ArrowRight,
  ChevronDown,
  Menu,
  GraduationCap,
  BookOpen,
  Files,
  Trophy,
  Building2,
  Phone,
  ArrowUpRight,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { BRAND_CONFIG } from "@/lib/brand"

import { paths } from "@/lib/learn-paths"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
const courseGroups = [
  { title: "School classes", options: paths.slice(0, 5) },
  { title: "Entrance exams", options: paths.slice(5) },
]
const links = [
  ["Test Series", "/tests", BookOpen],
  ["Question Papers", "/question-papers", Files],
  ["Leaderboard", "/leaderboard", Trophy],
  ["About Us", "/#about", Building2],
  ["Contact", "/#contact", Phone],
] as const
export function Navbar() {
  const { data: session, status } = useSession()
  const admin = session?.user?.role === "ADMIN"
  const pathname = usePathname()
  const router = useRouter()
  const drawerTarget = useRef<string | null>(null)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  useEffect(() => {
    const desktop = window.matchMedia("(min-width:1200px)")
    const dismiss = () => setOpen(false)
    desktop.addEventListener("change", dismiss)
    return () => desktop.removeEventListener("change", dismiss)
  }, [])
  const [scrolled, setScrolled] = useState(false)
  const [current, setCurrent] = useState("")
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return
    const top = document.getElementById("public-top")
    const shadow = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting)
    )
    if (top) shadow.observe(top)
    const sections = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const url = "/#" + entry.target.id
          setCurrent((previous) =>
            entry.isIntersecting ? url : previous === url ? "" : previous
          )
        }
      },
      { rootMargin: "-80px 0px -120px 0px" }
    )
    if (pathname === "/")
      for (const id of ["about", "contact"]) {
        const section = document.getElementById(id)
        if (section) sections.observe(section)
      }
    return () => {
      shadow.disconnect()
      sections.disconnect()
    }
  }, [pathname])
  // WebKit restores the prior scroll position as the modal releases its lock.
  // Defer section navigation until Radix has finished dismissing the drawer.
  const drawerLink = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const url = event.currentTarget.getAttribute("href") ?? ""
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (url.startsWith("/#")) {
      event.preventDefault()
      drawerTarget.current = url
    }
    close()
  }
  const nav = (mobile = false) =>
    links.map(([label, url, Icon]) => (
      <Link
        key={url}
        prefetch={false}
        href={url}
        onClick={mobile ? drawerLink : undefined}
        aria-current={
          pathname === url || pathname.startsWith(url + "/")
            ? "page"
            : pathname === "/" && current === url
              ? "location"
              : undefined
        }
        className="nav-destination"
      >
        {mobile && <Icon size={19} aria-hidden />}
        {label}
      </Link>
    ))
  const account = (mobile = false) =>
    status === "loading" ? null : session?.user ? (
      <PublicAccountMenu
        user={session.user}
        onNavigate={mobile ? close : undefined}
      />
    ) : (
      <Link
        className="flex min-h-11 items-center"
        href="/signin"
        onClick={close}
      >
        Login
      </Link>
    )
  return (
    <header
      data-scrolled={scrolled}
      className="public-header sticky top-0 border-b bg-white"
    >
      <div className="wrap flex items-center justify-between gap-2">
        <Link href="/" aria-label={BRAND_CONFIG.name + " home"}>
          <Image
            src={BRAND_CONFIG.logo}
            loading="eager"
            sizes="(max-width:767px) 112px, 144px"
            width={132}
            height={44}
            alt={BRAND_CONFIG.name}
            className="public-logo w-[clamp(76px,25vw,112px)] -translate-x-[13%] object-contain md:w-36"
          />
        </Link>
        <nav
          aria-label="Main"
          className="site-nav hidden items-center min-[1200px]:flex"
        >
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className="public-trigger courses-trigger">
              <GraduationCap size={20} aria-hidden />
              Courses <ChevronDown size={15} aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              sideOffset={10}
              className="public-menu course-menu w-[26rem]"
            >
              <div className="grid grid-cols-2 divide-x">
                {courseGroups.map((group) => (
                  <div
                    role="group"
                    aria-label={group.title}
                    key={group.title}
                    className="px-2"
                  >
                    <p aria-hidden className="course-label">
                      {group.title}
                    </p>
                    {group.options.map(([name, query]) => (
                      <DropdownMenuItem
                        key={query}
                        render={
                          <Link href={"/tests?" + query} prefetch={false} />
                        }
                      >
                        {name}
                        <ArrowUpRight aria-hidden className="ml-auto" />
                      </DropdownMenuItem>
                    ))}
                  </div>
                ))}
              </div>
              <DropdownMenuItem
                render={<Link href="/#courses" />}
                className="course-overview"
              >
                Browse all courses
                <ArrowRight size={16} aria-hidden />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {nav()}
        </nav>
        <div className="ml-auto flex items-center justify-end gap-1 text-sm font-semibold min-[1200px]:ml-0 min-[1200px]:min-w-60 min-[1200px]:gap-4 min-[1200px]:text-base sm:gap-3">
          <div className="hidden items-center gap-4 min-[1200px]:flex">
            {account()}
          </div>
          {status === "loading" ? (
            <span
              aria-hidden
              className="h-11 w-32 rounded-full bg-muted sm:w-40"
            />
          ) : (
            <Link
              className="action min-h-11! gap-1! px-3! text-xs sm:px-6! sm:text-base"
              href={
                session
                  ? admin
                    ? "/admin"
                    : "/student/dashboard"
                  : "/tests?pricing=FREE"
              }
            >
              {session
                ? admin
                  ? "Admin panel"
                  : "Dashboard"
                : "Start Free Test"}
              <ArrowRight size={17} aria-hidden />
            </Link>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="grid size-11 place-items-center rounded-full bg-muted min-[1200px]:hidden"
            >
              <Menu />
            </SheetTrigger>
            <SheetContent
              aria-describedby={undefined}
              onCloseAutoFocus={(event) => {
                const url = drawerTarget.current
                if (!url) return
                event.preventDefault()
                drawerTarget.current = null
                const section = document.getElementById(url.slice(2))
                if (pathname === "/" && section) {
                  if (window.location.hash !== url.slice(1))
                    window.history.pushState(null, "", url)
                  requestAnimationFrame(() => {
                    if (
                      !section.isConnected ||
                      window.location.hash !== url.slice(1)
                    )
                      return
                    section.tabIndex = -1
                    section.focus({ preventScroll: true })
                    section.scrollIntoView()
                  })
                } else router.push(url)
              }}
              className="public-drawer max-w-[22rem]! overflow-y-auto overscroll-contain p-6"
            >
              <SheetTitle>Menu</SheetTitle>
              <nav
                aria-label="Mobile navigation"
                className="mobile-site-nav mt-5 grid gap-1 text-base font-semibold"
              >
                <details className="mobile-courses">
                  <summary className="nav-destination">
                    <GraduationCap size={20} aria-hidden /> Courses{" "}
                    <ChevronDown size={16} className="ml-auto" aria-hidden />
                  </summary>
                  {courseGroups.map((group) => (
                    <div key={group.title} className="px-2">
                      <p className="course-label">{group.title}</p>
                      <div className="grid grid-cols-2 gap-1">
                        {group.options.map(([name, query]) => (
                          <Link
                            key={query}
                            href={"/tests?" + query}
                            prefetch={false}
                            onClick={close}
                            className="flex min-h-11 items-center rounded-lg bg-muted px-2 text-sm"
                          >
                            {name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <Link
                    className="course-overview"
                    href="/#courses"
                    onClick={drawerLink}
                  >
                    Browse all courses <ArrowRight size={16} aria-hidden />
                  </Link>
                </details>
                {nav(true)}
                <hr className="my-3" />
                {account(true)}
                {status === "unauthenticated" && (
                  <Link
                    className="flex min-h-11 items-center"
                    href="/signup"
                    onClick={close}
                  >
                    Create an account
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
