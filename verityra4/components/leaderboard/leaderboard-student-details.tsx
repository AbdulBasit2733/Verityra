"use client"

import { Award, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Progress } from "@/components/ui/progress"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { LeaderboardEntry } from "@/lib/leaderboard-ranking"

function BreakdownBody({ student }: { student: LeaderboardEntry }) {
  const details = student.subjectDetails ?? []

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="rounded-lg border border-border bg-muted/40 p-3.5">
          <p className="text-xs font-medium text-muted-foreground">
            Total Marks
          </p>
          <p className="mt-1 text-xl font-extrabold text-foreground tabular-nums">
            {student.score}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {student.maxMarks}
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-3.5">
          <p className="text-xs font-medium text-muted-foreground">
            Percentage
          </p>
          <p className="mt-1 text-xl font-extrabold text-primary tabular-nums">
            {student.percentage.toFixed(1)}%
          </p>
        </div>
      </div>

      {details.length > 0 && (
        <div className="space-y-3 pt-1">
          <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Subject Performance
          </h3>
          <div className="space-y-2.5">
            {details.map((sub) => (
              <div
                key={sub.testId}
                className="space-y-2 rounded-lg border border-border bg-card p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold leading-snug break-words text-foreground">
                      {sub.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-[10px]">
                        {sub.subject}
                      </Badge>
                      {sub.peerRank === 1 ? (
                        <Badge
                          variant="default"
                          className="gap-1 text-[10px] tabular-nums"
                        >
                          <Award className="h-3 w-3" aria-hidden />
                          Rank #1
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] tabular-nums"
                        >
                          Rank #{sub.peerRank}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="text-sm font-bold text-foreground">
                      {sub.percentage.toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {sub.marks} / {sub.maxMarks}
                    </p>
                  </div>
                </div>
                <Progress value={sub.percentage} className="h-2" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function LeaderboardStudentDetails({
  student,
  onOpenChange,
}: {
  student: LeaderboardEntry | null
  onOpenChange: (open: boolean) => void
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return (
      <Dialog open={Boolean(student)} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
          {student && (
            <>
              <DialogHeader className="space-y-2 text-left">
                <div className="flex flex-wrap items-center gap-2 pr-6">
                  <DialogTitle className="text-xl font-bold text-foreground">
                    {student.studentName}
                  </DialogTitle>
                  <Badge variant="default" className="tabular-nums">
                    Rank #{student.rank}
                  </Badge>
                </div>
                <DialogDescription className="text-xs leading-relaxed break-words">
                  {student.testSeriesTitle}
                  {student.standard ? ` · ${student.standard}` : ""}
                </DialogDescription>
              </DialogHeader>
              <BreakdownBody student={student} />
            </>
          )}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={Boolean(student)} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[88vh]">
        {student && (
          <div className="overflow-y-auto px-4 pb-6">
            <DrawerHeader className="px-0 text-left">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <DrawerTitle className="text-lg font-bold text-foreground">
                    {student.studentName}
                  </DrawerTitle>
                  <Badge variant="default" className="tabular-nums">
                    Rank #{student.rank}
                  </Badge>
                </div>
                <DrawerClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close breakdown"
                    className="shrink-0"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </Button>
                </DrawerClose>
              </div>
              <DrawerDescription className="text-xs leading-relaxed break-words">
                {student.testSeriesTitle}
                {student.standard ? ` · ${student.standard}` : ""}
              </DrawerDescription>
            </DrawerHeader>
            <BreakdownBody student={student} />
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
