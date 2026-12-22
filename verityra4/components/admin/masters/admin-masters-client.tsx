"use client"
import { AdminRecordRow } from "@/components/admin/admin-record-row"
import {
  Table,
  TableHead,
  TableBody,
  TableHeader,
  TableCell,
  TableRow,
} from "@/components/ui/table"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { useConfirm } from "@/components/providers/confirm-dialog-provider"
import { toast } from "@/components/ui/sonner"
import {
  Layers,
  Search,
  Plus,
  Pencil,
  Trash2,
  BookOpenCheck,
  GraduationCap,
  Building2,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { MasterItem } from "@/lib/mock-masters"
import {
  deleteSubjectAction,
  deleteStandardAction,
  deleteBoardAction,
} from "@/actions/master-actions"
import { SubjectDialog } from "./subject-dialog"
import { StandardDialog } from "./standard-dialog"
import { BoardDialog } from "./board-dialog"

export type MasterTab = "subjects" | "standards" | "boards"

interface AdminMastersClientProps {
  initialTab?: MasterTab
  initialSubjects: MasterItem[]
  initialStandards: MasterItem[]
  initialBoards: MasterItem[]
}

export function AdminMastersClient({
  initialTab = "subjects",
  initialSubjects,
  initialStandards,
  initialBoards,
}: AdminMastersClientProps) {
  const router = useRouter()
  const confirm = useConfirm()

  const [activeTab, setActiveTab] = React.useState<MasterTab>(initialTab)
  const [searchQuery, setSearchQuery] = React.useState("")

  const [subjects, setSubjects] = React.useState<MasterItem[]>(initialSubjects)
  const [standards, setStandards] =
    React.useState<MasterItem[]>(initialStandards)
  const [boards, setBoards] = React.useState<MasterItem[]>(initialBoards)

  // Dialog States
  const [subjectDialogOpen, setSubjectDialogOpen] = React.useState(false)
  const [editingSubject, setEditingSubject] = React.useState<MasterItem | null>(
    null
  )

  const [standardDialogOpen, setStandardDialogOpen] = React.useState(false)
  const [editingStandard, setEditingStandard] =
    React.useState<MasterItem | null>(null)

  const [boardDialogOpen, setBoardDialogOpen] = React.useState(false)
  const [editingBoard, setEditingBoard] = React.useState<MasterItem | null>(
    null
  )

  // Filtering
  const q = searchQuery.trim().toLowerCase()

  const filteredSubjects = React.useMemo(() => {
    if (!q) return subjects
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.code && s.code.toLowerCase().includes(q)) ||
        (s.description && s.description.toLowerCase().includes(q))
    )
  }, [subjects, q])

  const filteredStandards = React.useMemo(() => {
    if (!q) return standards
    return standards.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.code && s.code.toLowerCase().includes(q))
    )
  }, [standards, q])

  const filteredBoards = React.useMemo(() => {
    if (!q) return boards
    return boards.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.code && b.code.toLowerCase().includes(q))
    )
  }, [boards, q])

  // Delete Handlers
  const handleDeleteSubject = async (item: MasterItem) => {
    const ok = await confirm({
      title: `Delete Subject "${item.name}"?`,
      description:
        "Existing tests with this subject will remain intact, but it will be removed from future selection.",
      confirmText: "Delete Subject",
      cancelText: "Cancel",
      variant: "destructive",
      badgeText: "Subject Master",
    })
    if (!ok) return

    const res = await deleteSubjectAction(item.id)
    if (res.success) {
      toast.success(res.message || "Subject deleted.")
      setSubjects((prev) => prev.filter((s) => s.id !== item.id))
      router.refresh()
    } else {
      toast.error(res.error || "Failed to delete subject.")
    }
  }

  const handleDeleteStandard = async (item: MasterItem) => {
    const ok = await confirm({
      title: `Delete Standard "${item.name}"?`,
      description:
        "Existing test series will remain intact, but it will be removed from future selection.",
      confirmText: "Delete Standard",
      cancelText: "Cancel",
      variant: "destructive",
      badgeText: "Standard Master",
    })
    if (!ok) return

    const res = await deleteStandardAction(item.id)
    if (res.success) {
      toast.success(res.message || "Standard deleted.")
      setStandards((prev) => prev.filter((s) => s.id !== item.id))
      router.refresh()
    } else {
      toast.error(res.error || "Failed to delete standard.")
    }
  }

  const handleDeleteBoard = async (item: MasterItem) => {
    const ok = await confirm({
      title: `Delete Board "${item.name}"?`,
      description:
        "Existing test series will remain intact, but it will be removed from future selection.",
      confirmText: "Delete Board",
      cancelText: "Cancel",
      variant: "destructive",
      badgeText: "Board Master",
    })
    if (!ok) return

    const res = await deleteBoardAction(item.id)
    if (res.success) {
      toast.success(res.message || "Board deleted.")
      setBoards((prev) => prev.filter((b) => b.id !== item.id))
      router.refresh()
    } else {
      toast.error(res.error || "Failed to delete board.")
    }
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        icon={Layers}
        title={
          activeTab === "subjects"
            ? "Subjects"
            : activeTab === "boards"
              ? "Boards"
              : "Classes"
        }
        showRefresh
      >
        <div className="flex items-center gap-2">
          {activeTab === "subjects" && (
            <Button
              onClick={() => {
                setEditingSubject(null)
                setSubjectDialogOpen(true)
              }}
              size="sm"
              className="h-10 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-brand-primary-hover"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Subject
            </Button>
          )}
          {activeTab === "standards" && (
            <Button
              onClick={() => {
                setEditingStandard(null)
                setStandardDialogOpen(true)
              }}
              size="sm"
              className="h-10 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-brand-primary-hover"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Standard
            </Button>
          )}
          {activeTab === "boards" && (
            <Button
              onClick={() => {
                setEditingBoard(null)
                setBoardDialogOpen(true)
              }}
              size="sm"
              className="h-10 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-brand-primary-hover"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Board
            </Button>
          )}
        </div>
      </PageHeader>

      {/* Tabs Bar & Search */}
      <div className="flex flex-col items-stretch justify-between gap-3 border-b border-border pb-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-1.5 rounded-md border border-border/80 bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("subjects")}
            className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-colors ${
              activeTab === "subjects"
                ? "border border-border/60 bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5 text-primary" />
            <span>Subjects</span>
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
              {subjects.length}
            </Badge>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("standards")}
            className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-colors ${
              activeTab === "standards"
                ? "border border-border/60 bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            <span>Standards / Classes</span>
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
              {standards.length}
            </Badge>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("boards")}
            className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-colors ${
              activeTab === "boards"
                ? "border border-border/60 bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Building2 className="h-3.5 w-3.5 text-primary" />
            <span>Boards / Streams</span>
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
              {boards.length}
            </Badge>
          </button>
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="h-9 bg-card pl-8 text-xs"
          />
        </div>
      </div>

      {/* High-density Enterprise Table */}
      <div className="overflow-hidden rounded-lg border border-border/80 bg-card shadow-xs">
        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="border-b border-border bg-muted/40 font-semibold text-muted-foreground">
              <TableRow>
                <TableHead className="px-5 py-3.5">Name</TableHead>
                <TableHead className="px-4 py-3.5">Code</TableHead>
                {activeTab === "standards" && (
                  <TableHead className="px-4 py-3.5">Sort Order</TableHead>
                )}
                <TableHead className="px-4 py-3.5">Description</TableHead>
                <TableHead className="px-4 py-3.5">Status</TableHead>
                <TableHead className="px-5 py-3.5 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border/60">
              {/* SUBJECTS TAB */}
              {activeTab === "subjects" &&
                (filteredSubjects.length > 0 ? (
                  filteredSubjects.map((s) => (
                    <AdminRecordRow
                      key={s.id}
                      name={
                        <>
                          <div className="flex items-center gap-2">
                            <BookOpenCheck className="h-4 w-4 shrink-0 text-primary" />
                            <span>{s.name}</span>
                          </div>
                        </>
                      }
                    >
                      <TableCell data-field="Code" className="px-4 py-3.5">
                        {s.code ? (
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] font-semibold"
                          >
                            {s.code}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell
                        data-field="Description"
                        className="max-w-sm truncate px-4 py-3.5 text-muted-foreground"
                      >
                        {s.description || "—"}
                      </TableCell>
                      <TableCell data-field="Status" className="px-4 py-3.5">
                        {s.isActive ? (
                          <Badge className="gap-1 border-emerald-500/20 bg-emerald-500/10 text-[10px] font-bold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="gap-1 text-[10px] text-muted-foreground"
                          >
                            <XCircle className="h-3 w-3" /> Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell
                        data-field="Actions"
                        className="px-5 py-3.5 text-right"
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingSubject(s)
                              setSubjectDialogOpen(true)
                            }}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                            title="Edit Subject"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteSubject(s)}
                            className="h-8 w-8 p-0 text-rose-500 hover:bg-rose-500/10 hover:text-rose-700"
                            title="Delete Subject"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </AdminRecordRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No subjects found.
                    </TableCell>
                  </TableRow>
                ))}

              {/* STANDARDS TAB */}
              {activeTab === "standards" &&
                (filteredStandards.length > 0 ? (
                  filteredStandards.map((std) => (
                    <AdminRecordRow
                      key={std.id}
                      name={
                        <>
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                            <span>{std.name}</span>
                          </div>
                        </>
                      }
                    >
                      <TableCell data-field="Code" className="px-4 py-3.5">
                        {std.code ? (
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] font-semibold"
                          >
                            {std.code}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell
                        data-field="Order"
                        className="px-4 py-3.5 font-semibold text-muted-foreground"
                      >
                        {std.order ?? "—"}
                      </TableCell>
                      <TableCell
                        data-field="Description"
                        className="max-w-sm truncate px-4 py-3.5 text-muted-foreground"
                      >
                        {std.description || "—"}
                      </TableCell>
                      <TableCell data-field="Status" className="px-4 py-3.5">
                        {std.isActive ? (
                          <Badge className="gap-1 border-emerald-500/20 bg-emerald-500/10 text-[10px] font-bold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="gap-1 text-[10px] text-muted-foreground"
                          >
                            <XCircle className="h-3 w-3" /> Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell
                        data-field="Actions"
                        className="px-5 py-3.5 text-right"
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingStandard(std)
                              setStandardDialogOpen(true)
                            }}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                            title="Edit Standard"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteStandard(std)}
                            className="h-8 w-8 p-0 text-rose-500 hover:bg-rose-500/10 hover:text-rose-700"
                            title="Delete Standard"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </AdminRecordRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No standards found.
                    </TableCell>
                  </TableRow>
                ))}

              {/* BOARDS TAB */}
              {activeTab === "boards" &&
                (filteredBoards.length > 0 ? (
                  filteredBoards.map((b) => (
                    <AdminRecordRow
                      key={b.id}
                      name={
                        <>
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 shrink-0 text-primary" />
                            <span>{b.name}</span>
                          </div>
                        </>
                      }
                    >
                      <TableCell data-field="Code" className="px-4 py-3.5">
                        {b.code ? (
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] font-semibold"
                          >
                            {b.code}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell
                        data-field="Description"
                        className="max-w-sm truncate px-4 py-3.5 text-muted-foreground"
                      >
                        {b.description || "—"}
                      </TableCell>
                      <TableCell data-field="Status" className="px-4 py-3.5">
                        {b.isActive ? (
                          <Badge className="gap-1 border-emerald-500/20 bg-emerald-500/10 text-[10px] font-bold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="gap-1 text-[10px] text-muted-foreground"
                          >
                            <XCircle className="h-3 w-3" /> Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell
                        data-field="Actions"
                        className="px-5 py-3.5 text-right"
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingBoard(b)
                              setBoardDialogOpen(true)
                            }}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                            title="Edit Board"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteBoard(b)}
                            className="h-8 w-8 p-0 text-rose-500 hover:bg-rose-500/10 hover:text-rose-700"
                            title="Delete Board"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </AdminRecordRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No boards found.
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Dialog Modals */}
      <SubjectDialog
        open={subjectDialogOpen}
        onOpenChange={setSubjectDialogOpen}
        subject={editingSubject}
        onSuccess={(saved) => {
          setSubjects((prev) => {
            const exists = prev.some((s) => s.id === saved.id)
            return exists
              ? prev.map((s) => (s.id === saved.id ? saved : s))
              : [saved, ...prev]
          })
          router.refresh()
        }}
      />

      <StandardDialog
        open={standardDialogOpen}
        onOpenChange={setStandardDialogOpen}
        standard={editingStandard}
        onSuccess={(saved) => {
          setStandards((prev) => {
            const exists = prev.some((s) => s.id === saved.id)
            return exists
              ? prev.map((s) => (s.id === saved.id ? saved : s))
              : [saved, ...prev]
          })
          router.refresh()
        }}
      />

      <BoardDialog
        open={boardDialogOpen}
        onOpenChange={setBoardDialogOpen}
        board={editingBoard}
        onSuccess={(saved) => {
          setBoards((prev) => {
            const exists = prev.some((b) => b.id === saved.id)
            return exists
              ? prev.map((b) => (b.id === saved.id ? saved : b))
              : [saved, ...prev]
          })
          router.refresh()
        }}
      />
    </div>
  )
}
