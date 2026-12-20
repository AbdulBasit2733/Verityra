"use client"
import { useRef, useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { signOut } from "next-auth/react"
import {
  LayoutDashboard,
  GraduationCap,
  Layers3,
  BookOpen,
  Files,
  ClipboardCheck,
  Users,
  Wallet,
  UserRound,
  PanelLeft,
  LogOut,
  Search,
  X,
  Menu,
  ChevronRight,
} from "lucide-react"
import { sections, href, type Section, masters } from "@/lib/admin/model"
const entries = [
  ["overview", LayoutDashboard],
  ["masters", GraduationCap],
  ["test-series", Layers3],
  ["tests", BookOpen],
  ["question-papers", Files],
  ["submissions", ClipboardCheck],
  ["students", Users],
  ["payments", Wallet],
  ["profile", UserRound],
] as const
export function Shell({
  children,
  name,
  preview,
}: {
  children: React.ReactNode
  name: string
  preview?: Section
}) {
  const path = usePathname()
  const current = preview || ((path.split("/").at(2) || "overview") as Section)
  const search = useRef<HTMLDialogElement>(null),
    mobile = useRef<HTMLDialogElement>(null)
  const [small, collapse] = useState(false),
    [term, set] = useState("")
  function palette() {
    mobile.current?.close()
    set("")
    search.current?.showModal()
  }
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input,textarea,[contenteditable]")
      )
        return
      if (e.key.toLowerCase() === "k") {
        e.preventDefault()
        palette()
      }
      if (e.key.toLowerCase() === "b") {
        e.preventDefault()
        collapse((x) => !x)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])
  useEffect(() => {
    search.current?.close()
    mobile.current?.close()
  }, [path])
  const nav = (
    <nav aria-label="Admin navigation">
      <Link href="/admin" className="wordmark" aria-label="iZONE admin home" />
      {entries.map(([key, Icon], i) => (
        <div key={key}>
          {[1, 5, 8].includes(i) && (
            <small>
              {i === 1 ? "Academics" : i === 5 ? "Operations" : "Account"}
            </small>
          )}
          <Link
            href={href(key)}
            title={sections[key]}
            aria-label={sections[key]}
            aria-current={
              (masters.includes(current) ? "masters" : current) === key
                ? "page"
                : undefined
            }
          >
            <Icon />
            <span>{sections[key]}</span>
          </Link>
        </div>
      ))}
      <button
        onClick={() => signOut({ callbackUrl: "/signin" })}
        aria-label="Sign out"
      >
        <LogOut />
        <span>Sign out</span>
      </button>
    </nav>
  )
  const matches = (Object.keys(sections) as Section[]).filter((k) =>
    sections[k].toLowerCase().includes(term.toLowerCase())
  )
  return (
    <div className={small ? "adminFrame compact" : "adminFrame"}>
      <aside>{nav}</aside>
      <dialog className="mobilePanel" ref={mobile}>
        <button
          aria-label="Close navigation"
          onClick={() => mobile.current?.close()}
        >
          <X />
        </button>
        {nav}
      </dialog>
      <div className="work">
        <header>
          <button
            className="desktopToggle"
            aria-label="Toggle sidebar"
            aria-expanded={!small}
            onClick={() => collapse(!small)}
          >
            <PanelLeft />
          </button>
          <button
            className="mobileToggle"
            aria-label="Open navigation"
            onClick={() => mobile.current?.showModal()}
          >
            <Menu />
          </button>
          <span className="trail">
            Admin <ChevronRight />
            {sections[current]}
          </span>
          <button
            className="searchCommand"
            aria-label="Search admin pages"
            onClick={palette}
          >
            <Search />
            <span>Go to page</span>
            <kbd>Ctrl K</kbd>
          </button>
          <Link className="identity" href="/admin/profile">
            <b>{name.slice(0, 1)}</b>
            <span>
              {name}
              <small>{preview ? "Sample workspace" : "Administrator"}</small>
            </span>
          </Link>
        </header>
        <main>{children}</main>
      </div>
      <dialog ref={search} aria-label="Command palette">
        <div className="line">
          <input
            type="search"
            aria-label="Find page"
            placeholder="Go to page…"
            value={term}
            onChange={(e) => set(e.target.value)}
          />
          <button aria-label="Close" onClick={() => search.current?.close()}>
            <X />
          </button>
        </div>
        {matches.map((k) => (
          <Link
            className="command"
            key={k}
            onClick={() => search.current?.close()}
            href={href(k)}
          >
            {sections[k]}
            <ChevronRight />
          </Link>
        ))}
        {!matches.length && <p>No matching pages</p>}
      </dialog>
    </div>
  )
}
