"use client"

import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Toggle } from "@/components/ui/toggle"
import type { LeaderboardMode } from "@/lib/leaderboard-ranking"

export interface LeaderboardFilterState {
  standard: string
  stream: string
  seriesId: string
  subject: string
  testId: string
}

export function LeaderboardFilters({
  mode,
  state,
  onChange,
  onReset,
  standards,
  streams,
  seriesOptions,
  subjects,
  testOptions,
}: {
  mode: LeaderboardMode
  state: LeaderboardFilterState
  onChange: (next: LeaderboardFilterState) => void
  onReset: () => void
  standards: string[]
  streams: string[]
  seriesOptions: { id: string; title: string }[]
  subjects: string[]
  testOptions: { id: string; title: string }[]
}) {
  const hasActiveFilter =
    state.standard !== "ALL" ||
    state.stream !== "ALL" ||
    state.seriesId !== "ALL" ||
    state.subject !== "ALL" ||
    state.testId !== "ALL"

  const showAnySelect =
    standards.length > 0 ||
    (mode === "test-series" &&
      (streams.length > 0 || seriesOptions.length > 0)) ||
    (mode === "subject-test" && testOptions.length > 0)

  if (!showAnySelect && subjects.length === 0) return null

  return (
    <div aria-label="Leaderboard filters" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        {standards.length > 0 && (
          <Select
            value={state.standard}
            onValueChange={(val) =>
              onChange({
                standard: val || "ALL",
                stream: "ALL",
                seriesId: "ALL",
                subject: "ALL",
                testId: "ALL",
              })
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by Class or Standard"
              className="min-h-11 w-full border-border bg-card sm:w-40 dark:border-border dark:bg-card"
            >
              <SelectValue>
                {state.standard === "ALL" ? "All Classes" : state.standard}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Classes</SelectItem>
              {standards.map((std) => (
                <SelectItem key={std} value={std}>
                  {std}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {mode === "test-series" && streams.length > 0 && (
          <Select
            value={state.stream}
            onValueChange={(val) =>
              onChange({
                ...state,
                stream: val || "ALL",
                seriesId: "ALL",
              })
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by Stream or Category"
              className="min-h-11 w-full border-border bg-card sm:w-44 dark:border-border dark:bg-card"
            >
              <SelectValue>
                {state.stream === "ALL" ? "All Categories" : state.stream}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {streams.map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {mode === "test-series" && seriesOptions.length > 0 && (
          <Select
            value={state.seriesId}
            onValueChange={(val) =>
              onChange({
                ...state,
                seriesId: val || "ALL",
              })
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by Test Series"
              className="min-h-11 w-full border-border bg-card sm:w-64 dark:border-border dark:bg-card"
            >
              <SelectValue>
                {state.seriesId === "ALL"
                  ? "All Test Series"
                  : (seriesOptions.find((s) => s.id === state.seriesId)
                      ?.title ?? "All Test Series")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Test Series</SelectItem>
              {seriesOptions.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {mode === "subject-test" && testOptions.length > 0 && (
          <Select
            value={state.testId}
            onValueChange={(val) =>
              onChange({
                ...state,
                testId: val || "ALL",
              })
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by Individual Test"
              className="min-h-11 w-full border-border bg-card sm:w-72 dark:border-border dark:bg-card"
            >
              <SelectValue>
                {state.testId === "ALL"
                  ? "All Individual Tests"
                  : (testOptions.find((t) => t.id === state.testId)?.title ??
                    "All Individual Tests")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Individual Tests</SelectItem>
              {testOptions.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {hasActiveFilter && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-9 gap-1.5 px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {mode === "subject-test" && subjects.length > 0 && (
        <div
          role="group"
          aria-label="Filter by Subject"
          className="flex flex-wrap items-center gap-1.5"
        >
          <Toggle
            size="sm"
            variant="outline"
            pressed={state.subject === "ALL"}
            onPressedChange={() =>
              onChange({ ...state, subject: "ALL", testId: "ALL" })
            }
            className="rounded-full px-3.5 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            All Subjects
          </Toggle>
          {subjects.map((sub) => (
            <Toggle
              key={sub}
              size="sm"
              variant="outline"
              pressed={state.subject === sub}
              onPressedChange={() =>
                onChange({ ...state, subject: sub, testId: "ALL" })
              }
              className="rounded-full px-3.5 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {sub}
            </Toggle>
          ))}
        </div>
      )}
    </div>
  )
}
