"use client"
import {
  WorkspaceShell,
  type WorkspaceProps,
} from "@/components/portal/workspace-shell"
import {
  BookOpen,
  BookOpenCheck,
  Building2,
  CreditCard,
  FileCheck2,
  FileText,
  FileUp,
  GraduationCap,
  LayoutDashboard,
  User,
  Users,
  Plus,
} from "lucide-react"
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
export function AdminShell(props: WorkspaceProps) {
  return <WorkspaceShell {...props} groups={groups} commands={commands} />
}
