"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  WorkspaceShell,
  type WorkspaceProps,
} from "@/components/portal/workspace-shell"
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Download,
  Compass,
  FileText,
  Trophy,
  CreditCard,
  User,
} from "lucide-react"
import { CommandGroup, CommandItem } from "@/components/ui/command"
import { studentSearch } from "@/actions/student-search"
const groups = [
  [
    "Learning",
    [
      ["Dashboard", "/student/dashboard", LayoutDashboard],
      ["My tests", "/student/tests", BookOpen],
      ["Results", "/student/evaluations", ClipboardList],
      ["Downloads", "/student/downloads", Download],
    ],
  ],
  [
    "Explore",
    [
      ["Test series", "/tests", Compass],
      ["Question papers", "/question-papers", FileText],
      ["Leaderboard", "/leaderboard", Trophy],
    ],
  ],
  [
    "Account",
    [
      ["Purchases", "/student/purchases", CreditCard],
      ["Profile", "/student/profile", User],
    ],
  ],
] as const
function StudentSearch({ close }: { close: () => void }) {
  const [failed, setFailed] = useState(false)
  const [items, setItems] = useState<Awaited<
    ReturnType<typeof studentSearch>
  > | null>(null)
  const router = useRouter()
  useEffect(() => {
    let active = true
    studentSearch()
      .then((rows) => {
        if (active) setItems(rows)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [])
  if (failed)
    return (
      <p className="p-3 text-sm" role="alert">
        Tests and files could not be loaded. Reopen search to try again.
      </p>
    )
  if (!items)
    return (
      <p className="p-3 text-xs" role="status">
        Loading tests and resources...
      </p>
    )
  return items.length ? (
    <CommandGroup heading="My tests and files">
      {items.map(({ name, href }, i) => (
        <CommandItem
          key={href + i}
          value={name + " " + i}
          onSelect={() => {
            close()
            if (
              window.dispatchEvent(
                new Event("workspace:navigate", { cancelable: true })
              )
            )
              router.push(href)
          }}
        >
          {name}
        </CommandItem>
      ))}
    </CommandGroup>
  ) : null
}
export function StudentShell(props: WorkspaceProps) {
  return (
    <WorkspaceShell
      {...props}
      groups={groups}
      student
      searchContent={(close) => <StudentSearch close={close} />}
    />
  )
}
