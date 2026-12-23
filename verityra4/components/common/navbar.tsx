"use client"
import Image from "next/image"
import Link from "next/link"
import { PublicAccountMenu } from "./public-account-menu"
import { useState, useEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { ArrowRight, ChevronDown, Menu } from "lucide-react"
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
const links = [
  ["Test Series", "/tests"],
  ["Question Papers", "/question-papers"],
  ["Leaderboard", "/leaderboard"],
  ["About Us", "/#about"],
  ["Contact", "/#contact"],
]
export function Navbar() {
  const { data: session, status } = useSession()
  const admin = session?.user?.role === "ADMIN"
  const pathname = usePathname()
  const router = useRouter()
  const drawerTarget = useRef<string | null>(null)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const [scrolled, setScrolled] = useState(false)
  const [current, setCurrent] = useState("")
  useEffect(() => {
    let previous: string | undefined
    function update() {
      setScrolled(window.scrollY > 4)
      if (pathname !== "/") return
      const visible = ["about", "contact"]
        .map((id) => document.getElementById(id))
        .filter(
          (el) =>
            el &&
            el.getBoundingClientRect().top <= window.innerHeight * 0.4 &&
            el.getBoundingClientRect().bottom > 90
        )
      const next = visible.length ? "/#" + visible.at(-1)!.id : ""
      if (next !== previous) {
        previous = next
        setCurrent(next)
      }
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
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
    links.map(([label, url]) => (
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
        className="flex min-h-11 items-center"
      >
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
      className="public-header sticky top-0 z-40 border-b bg-white"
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
            className="w-[clamp(76px,25vw,112px)] -translate-x-[13%] object-contain md:w-36"
          />
        </Link>
        <nav
          aria-label="Main"
          className="site-nav hidden items-center gap-[clamp(20px,1.7vw,28px)] text-base font-semibold xl:flex"
        >
          <DropdownMenu>
            <DropdownMenuTrigger className="public-trigger flex min-h-11 items-center gap-1">
              Courses <ChevronDown size={19} />
            </DropdownMenuTrigger>
            <DropdownMenuContent sideOffset={8} className="public-menu w-52">
              {paths.map(([name, query]) => (
                <DropdownMenuItem
                  key={name}
                  render={<Link href={"/tests?" + query} />}
                  className="min-h-11"
                >
                  {name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {nav()}
        </nav>
        <div className="ml-auto flex items-center justify-end gap-1 text-sm font-semibold sm:gap-3 xl:ml-0 xl:min-w-64 xl:gap-4 xl:text-base">
          <div className="hidden items-center gap-4 xl:flex">{account()}</div>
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
              className="grid size-11 place-items-center xl:hidden"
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
                  section.tabIndex = -1
                  section.focus({ preventScroll: true })
                  section.scrollIntoView()
                } else router.push(url)
              }}
              className="public-drawer max-w-xs! overflow-y-auto p-6"
            >
              <SheetTitle>Menu</SheetTitle>
              <nav className="mt-3 grid gap-1 text-base font-semibold">
                <Link
                  className="flex min-h-11 items-center"
                  href="/#courses"
                  onClick={drawerLink}
                >
                  Courses
                </Link>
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
