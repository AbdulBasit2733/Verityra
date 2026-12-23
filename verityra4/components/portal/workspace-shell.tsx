"use client"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  useState,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { ChevronRight, User, LogOut, Search, Menu } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import {
  Command,
  CommandList,
  CommandInput,
  CommandEmpty,
  CommandItem,
  CommandGroup,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useConfirm } from "@/components/providers/confirm-dialog-provider"
import { BRAND_CONFIG } from "@/lib/brand"

export type WorkspaceGroups = readonly (readonly [
  string,
  readonly (readonly [string, string, typeof User])[],
])[]
export type WorkspaceProps = {
  children: ReactNode
  name: string
  email: string
  preference?: boolean
}
function watchWidth(notify: () => void) {
  const media = matchMedia("(min-width:1440px)")
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}
function Navigation({
  current,
  groups,
  student,
}: {
  current: string
  groups: WorkspaceGroups
  student: boolean
}) {
  const { setOpenMobile, isMobile, state } = useSidebar()
  const compact = !isMobile && state === "collapsed"
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          href={student ? "/student/dashboard" : "/admin"}
          aria-label={student ? "iZONE student" : "iZONE admin"}
          className="flex items-center gap-3"
          onClick={() => setOpenMobile(false)}
        >
          {compact ? (
            <span className="grid size-8 place-items-center rounded-md bg-primary font-bold text-primary-foreground">
              iZ
            </span>
          ) : (
            <>
              <Image
                src={BRAND_CONFIG.logo}
                className="h-auto"
                width={94}
                height={36}
                alt="iZONE"
                priority
              />
              <span className="border-l pl-3 text-sm font-semibold text-muted-foreground">
                {student ? "Student" : "Admin"}
              </span>
            </>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <nav
          aria-label={student ? "Student navigation" : "Administration"}
          className="flex min-h-full flex-col"
        >
          {groups.map(([group, items], index) => (
            <SidebarGroup
              key={group}
              className={group === "Account" ? "mt-auto border-t" : ""}
            >
              {index > 0 && group !== "Account" && !compact && (
                <SidebarGroupLabel>{group}</SidebarGroupLabel>
              )}
              <SidebarMenu>
                {items.map(([label, href, Icon]) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      isActive={current === href}
                      tooltip={compact ? label : undefined}
                      render={
                        <Link
                          prefetch={false}
                          aria-label={label}
                          aria-current={current === href ? "page" : undefined}
                          href={href}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <Icon aria-hidden />
                      {!compact && <span>{label}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}

function BottomNav({
  groups,
  path,
}: {
  groups: WorkspaceGroups
  path: string
}) {
  const { setOpenMobile } = useSidebar()
  return (
    <nav aria-label="Student shortcuts" className="student-dock md:hidden">
      {groups[0][1].slice(0, 3).map(([label, href, Icon], i) => (
        <Link
          key={href}
          href={href}
          aria-current={
            path === href || path.startsWith(href + "/") ? "page" : undefined
          }
        >
          <Icon size={18} />
          {i === 0 ? "Home" : label}
        </Link>
      ))}
      <button type="button" onClick={() => setOpenMobile(true)}>
        <Menu size={18} />
        More
      </button>
    </nav>
  )
}
export function WorkspaceShell({
  children,
  name,
  email,
  preference,
  groups,
  commands = groups,
  student = false,
  searchContent,
}: WorkspaceProps & {
  groups: WorkspaceGroups
  commands?: WorkspaceGroups
  student?: boolean
  searchContent?: (close: () => void) => ReactNode
}) {
  const routes = groups.flatMap(([, links]) => [...links])
  const path = usePathname(),
    router = useRouter(),
    confirm = useConfirm()
  const focused = student && path.startsWith("/student/tests/")
  const [expanded, setExpanded] = useState<string | null>(null)
  const wide = useSyncExternalStore(
    watchWidth,
    () => matchMedia("(min-width:1440px)").matches,
    () => false
  )
  const [manual, setManual] = useState(preference)
  const [search, setSearch] = useState(false)
  const current = routes.find(
    ([, url]) =>
      path === url || (url !== "/admin" && path.startsWith(url + "/"))
  )
  const title = current?.[0] || "Academic masters"
  const nested = current && path !== current[1]
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !e.defaultPrevented
      ) {
        e.preventDefault()
        setSearch((v) => !v)
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])
  async function logout() {
    if (
      await confirm({
        title: "Sign out?",
        description: "You’ll return to the iZONE home page.",
        confirmText: "Sign out",
        cancelText: "Cancel",
        variant: "destructive",
      })
    )
      await signOut({ callbackUrl: "/" })
  }
  return (
    <TooltipProvider>
      <SidebarProvider
        data-workspace={student ? "student" : "admin"}
        cookieScope={focused ? null : student ? "student" : "admin"}
        open={focused ? expanded === path : (manual ?? wide)}
        onOpenChange={focused ? (v) => setExpanded(v ? path : null) : setManual}
      >
        <Navigation
          student={student}
          groups={groups}
          current={current?.[1] || ""}
        />
        <SidebarInset className="min-w-0 flex-1">
          <header className="workspace-bar">
            <SidebarTrigger />
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-[13px]"
            >
              <Link
                className="hidden text-muted-foreground sm:inline"
                href={student ? "/student/dashboard" : "/admin"}
              >
                {student ? "Student" : "Administration"}
              </Link>
              <ChevronRight
                aria-hidden
                className="hidden size-3.5 text-muted-foreground sm:block"
              />
              {nested ? (
                <>
                  <Link
                    className="hidden text-muted-foreground sm:inline"
                    href={current[1]}
                  >
                    {title}
                  </Link>
                  <ChevronRight
                    aria-hidden
                    className="hidden size-3.5 sm:block"
                  />
                  <strong className="truncate">
                    {student
                      ? focused
                        ? "Workspace"
                        : "Result"
                      : path.endsWith("/new")
                        ? "Create"
                        : title === "Submissions"
                          ? "Review"
                          : "Edit"}
                  </strong>
                </>
              ) : (
                <strong>{title}</strong>
              )}
            </nav>
            <button
              className="workspace-search ml-auto"
              aria-label={student ? "Search student panel" : "Search admin"}
              onClick={() => setSearch(true)}
            >
              <Search size={16} />
              <span className="hidden sm:inline">
                {student ? "Search student panel" : "Search admin"}
              </span>
              <kbd className="ml-auto hidden text-xs sm:inline">Ctrl K</kbd>
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Account menu"
                className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-semibold text-primary"
              >
                {name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <div className="p-2">
                  <strong>{name}</strong>
                  <p className="text-xs text-muted-foreground">{email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={
                    <Link
                      href={student ? "/student/profile" : "/admin/profile"}
                    />
                  }
                >
                  <User />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <div
            data-admin-outlet={!student || undefined}
            data-student-outlet={student || undefined}
            data-focused={focused || undefined}
          >
            {children}
          </div>
          {student && !focused && <BottomNav groups={groups} path={path} />}
        </SidebarInset>
        <Dialog open={search} onOpenChange={setSearch}>
          <DialogContent className="p-0" aria-describedby={undefined}>
            <DialogTitle className="sr-only">
              {student ? "Search student panel" : "Search admin"}
            </DialogTitle>
            <Command>
              <CommandInput placeholder="Find a page or action" />
              <CommandList>
                <CommandEmpty>No matching pages</CommandEmpty>
                {commands.map(([group, items]) => (
                  <CommandGroup key={group} heading={group}>
                    {items.map(([label, url, Icon]) => (
                      <CommandItem
                        key={url}
                        onSelect={() => {
                          setSearch(false)
                          if (
                            window.dispatchEvent(
                              new Event("workspace:navigate", {
                                cancelable: true,
                              })
                            )
                          )
                            router.push(url)
                        }}
                      >
                        <Icon className="mr-2 size-4" />
                        {label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ))}
                {search && searchContent?.(() => setSearch(false))}
              </CommandList>
            </Command>
          </DialogContent>
        </Dialog>
      </SidebarProvider>
    </TooltipProvider>
  )
}
