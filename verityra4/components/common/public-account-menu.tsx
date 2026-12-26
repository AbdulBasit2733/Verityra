"use client"
import Link from "next/link"
import { useState } from "react"
import { signOut } from "next-auth/react"
import type { Session } from "next-auth"
import { toast } from "@/components/ui/sonner"
import {
  UserRound,
  BookOpen,
  ChartNoAxesColumn,
  Download,
  LogOut,
  ChevronDown,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

type Props = { user: Session["user"]; onNavigate?: () => void }
const studentLinks = [
  ["My profile", "/student/profile", UserRound],
  ["My tests", "/student/tests", BookOpen],
  ["Results", "/student/evaluations", ChartNoAxesColumn],
  ["Downloads", "/student/downloads", Download],
] as const
const adminLinks = [["Admin profile", "/admin/profile", UserRound]] as const

export function PublicAccountMenu({ user, onNavigate }: Props) {
  const [pending, setPending] = useState(false)
  const links = user.role === "ADMIN" ? adminLinks : studentLinks
  const initials = user.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => Array.from(s)[0])
    .join("")
    .toUpperCase()
  const identity = (
    <div className="min-w-0 text-sm [overflow-wrap:anywhere]">
      <p className="line-clamp-2 font-bold text-foreground">
        {user.name?.trim() || "My account"}
      </p>
      {user.email && (
        <p className="mt-1 font-normal text-muted-foreground">{user.email}</p>
      )}
    </div>
  )
  async function logout() {
    if (pending) return
    setPending(true)
    try {
      await signOut({ callbackUrl: "/" })
    } catch {
      setPending(false)
      toast.error("Could not sign out. Please try again.")
    }
  }
  const logoutText = (
    <>
      <LogOut size={17} aria-hidden />
      {pending ? "Signing out..." : "Sign out"}
    </>
  )
  if (onNavigate)
    return (
      <div className="grid gap-1">
        {identity}
        {links.map(([label, url, Icon]) => (
          <Link
            className="flex min-h-11 items-center gap-3"
            key={url}
            href={url}
            onClick={onNavigate}
          >
            <Icon size={17} aria-hidden />
            {label}
          </Link>
        ))}
        <button
          className="flex min-h-11 items-center gap-3 text-destructive"
          disabled={pending}
          onClick={logout}
        >
          {logoutText}
        </button>
      </div>
    )
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        disabled={pending}
        className="public-trigger flex min-h-11 items-center gap-1 rounded-full px-1"
      >
        <Avatar aria-hidden>
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback className="bg-secondary font-bold text-primary">
            {initials || <UserRound size={18} />}
          </AvatarFallback>
        </Avatar>
        <ChevronDown size={16} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="public-menu w-60"
      >
        <DropdownMenuLabel>{identity}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {links.map(([label, url, Icon]) => (
          <DropdownMenuItem key={url} render={<Link href={url} />}>
            <Icon aria-hidden />
            {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={pending}
          onClick={logout}
        >
          {logoutText}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
