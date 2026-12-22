"use client"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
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
  const { data: session } = useSession()
  const admin = session?.user?.role === "ADMIN"
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const nav = links.map(([label, url]) => (
    <Link
      key={url}
      prefetch={false}
      href={url}
      onClick={close}
      aria-current={pathname === url ? "page" : undefined}
      className="flex min-h-11 items-center"
    >
      {label}
    </Link>
  ))
  const account = session ? (
    <>
      <Link
        href={admin ? "/admin/profile" : "/student/profile"}
        onClick={close}
      >
        Profile
      </Link>
      <button
        className="min-h-11 cursor-pointer text-left"
        onClick={() => {
          close()
          void signOut({ callbackUrl: "/" })
        }}
      >
        Sign out
      </button>
    </>
  ) : (
    <Link href="/signin" onClick={close}>
      Login
    </Link>
  )
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex h-16 w-[92%] max-w-[1404px] items-center justify-between gap-2 md:h-20 xl:h-[93px]">
        <Link href="/" aria-label={BRAND_CONFIG.name + " home"}>
          <Image
            src={BRAND_CONFIG.logo}
            loading="eager"
            sizes="(max-width:767px) 112px, 144px"
            width={132}
            height={44}
            alt={BRAND_CONFIG.name}
            className="w-[clamp(76px,25vw,112px)] object-contain md:w-42 dark:rounded-md dark:bg-white"
          />
        </Link>
        <nav
          aria-label="Main"
          className="site-nav hidden items-center gap-[min(2vw,32px)] text-[clamp(16px,1.2vw,19px)] font-bold xl:flex"
        >
          <DropdownMenu>
            <DropdownMenuTrigger className="flex min-h-11 items-center gap-1">
              Courses <ChevronDown size={19} />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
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
          {nav}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm font-bold xl:ml-0 xl:gap-5 xl:text-lg">
          <div className="hidden items-center gap-4 xl:flex">{account}</div>
          <Link
            className="action min-h-11! gap-1! px-3! text-xs sm:px-6! sm:text-base xl:min-h-13!"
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
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="grid size-11 place-items-center xl:hidden"
            >
              <Menu />
            </SheetTrigger>
            <SheetContent
              aria-describedby={undefined}
              className="max-w-xs! overflow-y-auto"
            >
              <SheetTitle>Menu</SheetTitle>
              <nav className="mt-6 grid gap-3 text-base font-semibold">
                <Link href="/#courses" onClick={close}>
                  Courses
                </Link>
                {nav}
                <hr />
                {account}
                {!session && (
                  <Link href="/signup" onClick={close}>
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
