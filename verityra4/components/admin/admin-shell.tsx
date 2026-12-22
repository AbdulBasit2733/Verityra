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
import {
  BookOpen,
  BookOpenCheck,
  Building2,
  ChevronRight,
  CreditCard,
  FileCheck2,
  FileText,
  FileUp,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Search,
  User,
  Users,
  Plus,
} from "lucide-react"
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

const groups = [
  [
    "Workspace",
    [
      ["Overview", "/admin", LayoutDashboard],
      ["Submissions", "/admin/submissions", FileCheck2],
    ],
  ],
  [
    "Academics",
    [
      ["Test series", "/admin/test-series", BookOpen],
      ["Subject tests", "/admin/tests", FileText],
      ["Question papers", "/admin/question-papers", FileUp],
    ],
  ],
  [
    "Masters",
    [
      ["Subjects", "/admin/masters/subjects", BookOpenCheck],
      ["Classes", "/admin/masters/standards", GraduationCap],
      ["Boards", "/admin/masters/boards", Building2],
    ],
  ],
  [
    "Management",
    [
      ["Students", "/admin/students", Users],
      ["Payments", "/admin/payments", CreditCard],
    ],
  ],
  ["Account", [["Profile", "/admin/profile", User]]],
] as const
const commands = [
  ...groups,
  [
    "Create",
    [
      ["Create test series", "/admin/test-series/new", Plus],
      ["Create subject test", "/admin/tests/new", Plus],
      ["Upload question paper", "/admin/question-papers/new", Plus],
    ],
  ],
] as const
const routes = groups.flatMap(
  ([, links]) => [...links] as Array<readonly [string, string, typeof User]>
)
function watchWidth(notify: () => void) {
  const media = matchMedia("(min-width:1440px)")
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}
function Navigation({ current }: { current: string }) {
  const { setOpenMobile, isMobile, state } = useSidebar()
  const compact = !isMobile && state === "collapsed"
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          href="/admin"
          aria-label="iZONE admin"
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
                Admin
              </span>
            </>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Administration" className="flex min-h-full flex-col">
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
export function AdminShell({
  children,
  name,
  email,
  preference,
}: {
  children: ReactNode
  name: string
  email: string
  preference?: boolean
}) {
  const path = usePathname(),
    router = useRouter(),
    confirm = useConfirm()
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
        data-workspace="admin"
        open={manual ?? wide}
        onOpenChange={setManual}
      >
        <Navigation current={current?.[1] || ""} />
        <SidebarInset className="min-w-0 flex-1">
          <header className="admin-bar">
            <SidebarTrigger />
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-[13px]"
            >
              <Link
                className="hidden text-muted-foreground sm:inline"
                href="/admin"
              >
                Administration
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
                    {path.endsWith("/new")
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
              className="admin-search ml-auto"
              aria-label="Search admin"
              onClick={() => setSearch(true)}
            >
              <Search size={16} />
              <span className="hidden sm:inline">Search admin</span>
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
                <DropdownMenuItem render={<Link href="/admin/profile" />}>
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
          <div data-admin-outlet>{children}</div>
        </SidebarInset>
        <Dialog open={search} onOpenChange={setSearch}>
          <DialogContent className="p-0" aria-describedby={undefined}>
            <DialogTitle className="sr-only">Search admin</DialogTitle>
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
                          router.push(url)
                        }}
                      >
                        <Icon className="mr-2 size-4" />
                        {label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ))}
              </CommandList>
            </Command>
          </DialogContent>
        </Dialog>
      </SidebarProvider>
    </TooltipProvider>
  )
}
