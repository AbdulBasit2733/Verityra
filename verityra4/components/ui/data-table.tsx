"use client"

import * as React from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DateFilterPicker,
  DateFilterValue,
  isDateMatchingFilter,
} from "@/components/ui/date-picker"
import { GlobalPagination } from "@/components/ui/pagination"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface DataTableColumn<T> {
  id: string
  header: string
  mobileSummary?: (row: T) => React.ReactNode
  accessor?: (row: T) => React.ReactNode
  cell?: (row: T) => React.ReactNode
  sortable?: boolean
  sortAccessor?: (row: T) => string | number | Date | null | undefined
  searchAccessor?: (row: T) => string
  className?: string
  headerClassName?: string
  hideable?: boolean
  defaultHidden?: boolean
}

export interface DataTableFilterOption {
  label: string
  value: string
  count?: number
  hint?: string
  icon?: React.ComponentType<{ className?: string }>
}

export interface DataTableFilter<T> {
  id: string
  label: string
  options: DataTableFilterOption[]
  accessor: (row: T) => string | string[]
  defaultValue?: string
  icon?: React.ComponentType<{ className?: string }>
  searchable?: boolean
  searchPlaceholder?: string
  allLabel?: string
  width?: string
}

interface DataTableCommandFilterProps {
  label: string
  icon?: React.ComponentType<{ className?: string }>
  options: DataTableFilterOption[]
  selectedValue: string
  onSelect: (value: string) => void
  placeholder?: string
  allLabel?: string
  width?: string
}

function DataTableCommandFilter({
  label,
  icon: Icon,
  options,
  selectedValue,
  onSelect,
  placeholder,
  allLabel,
  width = "w-64",
}: DataTableCommandFilterProps) {
  const [open, setOpen] = React.useState(false)

  const isActive = selectedValue !== "ALL" && selectedValue !== ""
  const selectedOption = options.find((opt) => opt.value === selectedValue)
  const defaultAll = allLabel || `All ${label}s`

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect("ALL")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative inline-flex max-w-full">
        <PopoverTrigger
          className={cn(
            "inline-flex h-9 w-full min-w-0 cursor-pointer items-center justify-between gap-1.5 rounded-md border px-3 text-xs font-semibold shadow-2xs transition-colors outline-none select-none",
            isActive
              ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/15"
              : "border-border/80 bg-background text-foreground hover:bg-muted/50"
          )}
        >
          <div className="flex items-center gap-1.5 truncate">
            {Icon && (
              <Icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              />
            )}
            <span className="font-medium text-muted-foreground">{label}:</span>
            <span className="truncate font-bold">
              {isActive ? selectedOption?.label || selectedValue : defaultAll}
            </span>
          </div>

          {isActive ? (
            <span aria-hidden className="w-5 shrink-0" />
          ) : (
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
          )}
        </PopoverTrigger>
        {isActive && (
          <button
            type="button"
            aria-label={"Clear " + label + " filter"}
            className="absolute inset-y-0 right-0 grid w-9 place-items-center rounded-md text-primary hover:bg-primary/10"
            onClick={handleClear}
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>

      <PopoverContent align="start" className={cn("p-0 shadow-md", width)}>
        <Command>
          <CommandInput
            placeholder={placeholder || `Search ${label.toLowerCase()}...`}
            className="h-8 text-xs"
          />
          <CommandList className="max-h-60 p-1">
            <CommandEmpty className="py-3 text-center text-xs text-muted-foreground">
              No {label.toLowerCase()} found.
            </CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="ALL"
                onSelect={() => {
                  onSelect("ALL")
                  setOpen(false)
                }}
                className="flex items-center justify-between py-1.5 text-xs font-semibold"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-sm border border-primary/40",
                      !isActive
                        ? "bg-primary text-primary-foreground"
                        : "opacity-40 [&_svg]:invisible"
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </div>
                  <span>{defaultAll}</span>
                </div>
              </CommandItem>

              {options.map((opt) => {
                const isSelected = selectedValue === opt.value
                return (
                  <CommandItem
                    key={opt.value}
                    value={`${opt.label} ${opt.value} ${opt.hint || ""}`}
                    onSelect={() => {
                      onSelect(opt.value)
                      setOpen(false)
                    }}
                    className="flex cursor-pointer items-center justify-between py-1.5 text-xs font-medium"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded-sm border border-primary/40",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "opacity-40 [&_svg]:invisible"
                        )}
                      >
                        <Check className="h-3 w-3" />
                      </div>
                      <span className="truncate">{opt.label}</span>
                      {opt.hint && (
                        <span className="text-[10px] text-muted-foreground">
                          ({opt.hint})
                        </span>
                      )}
                    </div>
                    {typeof opt.count === "number" && (
                      <Badge
                        variant="secondary"
                        className="ml-2 h-4 px-1 text-[10px] text-muted-foreground"
                      >
                        {opt.count}
                      </Badge>
                    )}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function subscribeNarrow(update: () => void) {
  const media = window.matchMedia("(max-width:767px)")
  media.addEventListener("change", update)
  return () => media.removeEventListener("change", update)
}

export interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]
  keyExtractor: (row: T) => string
  searchPlaceholder?: string
  filters?: DataTableFilter<T>[]
  dateAccessor?: (row: T) => Date | string | null | undefined
  dateFilterLabel?: string
  defaultSortColumn?: string
  defaultSortDirection?: "asc" | "desc"
  renderListItem?: (row: T) => React.ReactNode
  quickFilter?: string
  compact?: boolean
  serverPage?: {
    page: number
    total: number
    onChange: (page: number, size: number) => void
  }
  defaultPageSize?: number
  showSerialNumber?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
  toolbarActions?: React.ReactNode
  className?: string
  defaultViewMode?: "auto" | "table" | "grid"
  renderCard?: (row: T, index: number, serialNumber: number) => React.ReactNode
  gridClassName?: string
  tableClassName?: string
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  searchPlaceholder = "Search by keyword, candidate, or title...",
  filters = [],
  dateAccessor,
  dateFilterLabel = "Filter by date",
  defaultSortColumn,
  defaultSortDirection = "desc",
  compact = false,
  renderListItem,
  quickFilter,
  serverPage,
  defaultPageSize = 10,
  showSerialNumber = true,
  emptyTitle = "No matching records found",
  emptyDescription = "Try adjusting your search query, status filters, or date range.",
  emptyAction,
  toolbarActions,
  className,
  defaultViewMode = "auto",
  renderCard,
  gridClassName,
  tableClassName,
}: DataTableProps<T>) {
  const [showFilters, setShowFilters] = React.useState(false)
  const narrow = React.useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia("(max-width:767px)").matches,
    () => false
  )
  const [chosenMode, setViewMode] = React.useState<"auto" | "table" | "grid">(
    defaultViewMode
  )
  const viewMode = compact && narrow ? "auto" : chosenMode
  const [searchQuery, setSearchQuery] = React.useState("")
  const [activeFilters, setActiveFilters] = React.useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {}
    for (const f of filters) {
      initial[f.id] = f.defaultValue || "ALL"
    }
    return initial
  })
  const [dateFilter, setDateFilter] = React.useState<DateFilterValue>({
    preset: "ALL",
    selectedDate: null,
  })
  const [sortColumn, setSortColumn] = React.useState<string | null>(
    defaultSortColumn || null
  )
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">(
    defaultSortDirection
  )
  const [requestedPage, setCurrentPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(defaultPageSize)

  // Column visibility state
  const [columnVisibility, setColumnVisibility] = React.useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {}
    for (const col of columns) {
      initial[col.id] = !col.defaultHidden
    }
    return initial
  })

  const visibleColumns = React.useMemo(() => {
    if (compact && narrow) return columns
    return columns.filter((col) => columnVisibility[col.id] !== false)
  }, [columns, columnVisibility, compact, narrow])

  const handleSort = (colId: string) => {
    if (sortColumn === colId) {
      if (sortDirection === "asc") {
        setSortDirection("desc")
      } else {
        setSortColumn(null)
      }
    } else {
      setSortColumn(colId)
      setSortDirection("asc")
    }
    setCurrentPage(1)
  }

  const handleFilterChange = (filterId: string, value: string) => {
    setActiveFilters((prev) => ({
      ...prev,
      [filterId]: value,
    }))
    setCurrentPage(1)
  }

  const hasActiveControls = React.useMemo(() => {
    if (searchQuery.trim().length > 0) return true
    if (dateFilter.preset !== "ALL") return true
    for (const f of filters) {
      if ((activeFilters[f.id] || "ALL") !== "ALL") return true
    }
    return false
  }, [searchQuery, dateFilter, filters, activeFilters])

  const resetAllFilters = () => {
    setSearchQuery("")
    const resetMap: Record<string, string> = {}
    for (const f of filters) {
      resetMap[f.id] = "ALL"
    }
    setActiveFilters(resetMap)
    setDateFilter({ preset: "ALL", selectedDate: null })
    setCurrentPage(1)
  }

  // 1. Filter by search, dropdowns, and date
  const filteredData = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return data.filter((row) => {
      // Search check
      if (query.length > 0) {
        const matchesSearch = columns.some((col) => {
          if (col.searchAccessor) {
            return col.searchAccessor(row).toLowerCase().includes(query)
          }
          if (col.sortAccessor) {
            const val = col.sortAccessor(row)
            return val !== null && val !== undefined
              ? String(val).toLowerCase().includes(query)
              : false
          }
          return false
        })
        if (!matchesSearch) return false
      }

      // Dropdown filters check
      for (const filter of filters) {
        const selectedVal = activeFilters[filter.id] || "ALL"
        if (selectedVal !== "ALL") {
          const rowVal = filter.accessor(row)
          if (Array.isArray(rowVal)) {
            if (!rowVal.includes(selectedVal)) return false
          } else if (rowVal !== selectedVal) {
            return false
          }
        }
      }

      // Date filter check
      if (dateAccessor && dateFilter.preset !== "ALL") {
        const rowDate = dateAccessor(row)
        if (!isDateMatchingFilter(rowDate, dateFilter)) return false
      }

      return true
    })
  }, [
    data,
    columns,
    searchQuery,
    filters,
    activeFilters,
    dateAccessor,
    dateFilter,
  ])

  // 2. Sort filtered rows
  const sortedData = React.useMemo(() => {
    if (!sortColumn) return filteredData
    const col = columns.find((c) => c.id === sortColumn)
    if (!col || !col.sortable) return filteredData

    const accessor = col.sortAccessor
    if (!accessor) return filteredData

    return [...filteredData].sort((a, b) => {
      const valA = accessor(a)
      const valB = accessor(b)

      if (valA === valB) return 0
      if (valA === null || valA === undefined) return 1
      if (valB === null || valB === undefined) return -1

      let comparison = 0
      if (valA instanceof Date && valB instanceof Date) {
        comparison = valA.getTime() - valB.getTime()
      } else if (typeof valA === "number" && typeof valB === "number") {
        comparison = valA - valB
      } else {
        comparison = String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: "base",
        })
      }

      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [filteredData, sortColumn, sortDirection, columns])

  // Clamp before slicing so a shrinking result set never shows a blank page.
  const totalPages = Math.max(
    1,
    Math.ceil((serverPage?.total ?? sortedData.length) / pageSize)
  )
  const currentPage = serverPage?.page ?? Math.min(requestedPage, totalPages)
  const paginatedData = React.useMemo(() => {
    if (serverPage) return sortedData
    const startIndex = (currentPage - 1) * pageSize
    return sortedData.slice(startIndex, startIndex + pageSize)
  }, [sortedData, currentPage, pageSize, serverPage])

  const list = Boolean(renderListItem && viewMode === "auto")
  const quick = quickFilter
    ? filters.find((f) => f.id === quickFilter)
    : undefined
  const totalCols = (showSerialNumber ? 1 : 0) + visibleColumns.length

  return (
    <div
      data-student-list={renderListItem ? true : undefined}
      data-admin-grid={compact || undefined}
      className={cn(
        "overflow-hidden rounded-md border border-border bg-card shadow-none",
        className
      )}
    >
      {/* =========================================================================
          TABLE TOOLBAR: Multi-tier toolbar matching Reference Screenshots
          Row 1: Search input + Column Selector + Toolbar Actions
          Row 2: Dropdown filters + Date Picker + Reset Filters
      ========================================================================= */}
      <div className="space-y-3 border-b border-border p-4 sm:p-5">
        {quick && quick.options.length > 1 && data.length > 0 && (
          <div
            role="group"
            aria-label={quick.label}
            className="student-choices"
          >
            {[{ value: "ALL", label: "All" }, ...quick.options].map((o) => (
              <button
                type="button"
                key={o.value}
                aria-pressed={(activeFilters[quick.id] || "ALL") === o.value}
                onClick={() => handleFilterChange(quick.id, o.value)}
              >
                {o.label}{" "}
                <span>
                  {o.value === "ALL"
                    ? data.length
                    : data.filter((row) => quick.accessor(row) === o.value)
                        .length}
                </span>
              </button>
            ))}
          </div>
        )}
        {/* Tier 1: Search & Right Tools */}
        <div
          className={
            serverPage
              ? "hidden md:flex"
              : "flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center"
          }
        >
          {!serverPage && (
            <div className="relative max-w-2xl flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                className="h-10 rounded-md border-border bg-muted/50 pr-9 pl-10 text-xs shadow-none focus-visible:border-primary focus-visible:ring-primary/20 sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("")
                    setCurrentPage(1)
                  }}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          <div className="hidden shrink-0 items-center justify-end gap-2 md:flex">
            {renderListItem ? (
              <select
                aria-label="Layout"
                className="rounded-md border bg-card px-2 text-[13px]"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as typeof viewMode)}
              >
                <option value="auto">List</option>
                {renderCard && <option value="grid">Grid</option>}
                <option value="table">Table</option>
              </select>
            ) : (
              <>
                {/* View Mode Switcher: [ ▦ Grid | ▤ Table ] */}
                <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100/70 p-0.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950/70">
                  <button
                    type="button"
                    onClick={() =>
                      setViewMode(viewMode === "grid" ? "auto" : "grid")
                    }
                    title="Grid Card View (Default on Mobile)"
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center justify-center rounded-sm px-2.5 text-xs font-semibold transition-colors",
                      viewMode === "grid"
                        ? "!bg-white !text-primary !shadow-2xs dark:!bg-slate-800 dark:!text-blue-400"
                        : viewMode === "auto"
                          ? "bg-white text-primary shadow-2xs md:bg-transparent md:text-muted-foreground md:shadow-none dark:bg-slate-800 dark:text-blue-400"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    )}
                  >
                    <LayoutGrid className="h-3.5 w-3.5 sm:mr-1" />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setViewMode(viewMode === "table" ? "auto" : "table")
                    }
                    title="Table List View (Default on Desktop)"
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center justify-center rounded-sm px-2.5 text-xs font-semibold transition-colors",
                      viewMode === "table"
                        ? "!bg-white !text-primary !shadow-2xs dark:!bg-slate-800 dark:!text-blue-400"
                        : viewMode === "auto"
                          ? "hidden md:inline-flex md:bg-white md:text-primary md:shadow-2xs md:dark:bg-slate-800 md:dark:text-blue-400"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    )}
                  >
                    <List className="h-3.5 w-3.5 sm:mr-1" />
                    <span className="hidden sm:inline">Table</span>
                  </button>
                </div>
              </>
            )}{" "}
            {/* Columns (N/N) Dropdown Selector (Table view only) */}
            {!list && viewMode !== "grid" && (
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-semibold text-foreground shadow-none transition-colors outline-none hover:bg-muted sm:h-10 sm:gap-2 sm:px-3.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                  <span className="hidden sm:inline">
                    Columns ({visibleColumns.length}/{columns.length})
                  </span>
                  <span className="text-[11px] sm:hidden">
                    ({visibleColumns.length})
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="text-[11px] font-bold text-slate-400">
                    Toggle Columns
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {columns.map((col) => {
                    const isVisible = columnVisibility[col.id] !== false
                    return (
                      <DropdownMenuCheckboxItem
                        key={col.id}
                        disabled={
                          compact && isVisible && visibleColumns.length === 1
                        }
                        checked={isVisible}
                        onCheckedChange={(checked) => {
                          setColumnVisibility((prev) => ({
                            ...prev,
                            [col.id]: !!checked,
                          }))
                        }}
                        className="text-xs font-medium"
                      >
                        {col.header}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {toolbarActions}
          </div>
        </div>

        {compact && (filters.length > 0 || dateAccessor) && (
          <Button
            type="button"
            variant="outline"
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            {serverPage ? "Filter this page" : "Filters"}
          </Button>
        )}
        {/* Tier 2: Wrapping Filter Strip */}
        {(!compact || showFilters) &&
          (filters.length > 0 || dateAccessor || hasActiveControls) && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
              {renderListItem && (
                <select
                  aria-label="Sort by"
                  className="rounded-md border bg-card px-2 text-[13px]"
                  value={sortColumn ? sortColumn + ":" + sortDirection : ""}
                  onChange={(e) => {
                    const [key, direction] = e.target.value.split(":")
                    setSortColumn(key || null)
                    setSortDirection(direction === "asc" ? "asc" : "desc")
                    setCurrentPage(1)
                  }}
                >
                  <option value="">Default order</option>
                  {columns
                    .filter((c) => c.sortable)
                    .flatMap((c) =>
                      ["asc", "desc"].map((dir) => (
                        <option key={c.id + dir} value={c.id + ":" + dir}>
                          {c.header}{" "}
                          {dir === "asc" ? "ascending" : "descending"}
                        </option>
                      ))
                    )}
                </select>
              )}
              {/* Dropdown & Command Popover Filters */}
              {filters
                .filter(
                  (f) => !quick || f !== quick || quick.options.length <= 1
                )
                .map((filter) => {
                  const currentVal = activeFilters[filter.id] || "ALL"

                  if (filter.searchable) {
                    return (
                      <DataTableCommandFilter
                        key={filter.id}
                        label={filter.label}
                        icon={filter.icon}
                        options={filter.options}
                        selectedValue={currentVal}
                        onSelect={(val) => handleFilterChange(filter.id, val)}
                        placeholder={filter.searchPlaceholder}
                        allLabel={filter.allLabel}
                        width={filter.width}
                      />
                    )
                  }

                  const activeOption = filter.options.find(
                    (o) => o.value === currentVal
                  )
                  const isFiltered = currentVal !== "ALL"
                  const FilterIcon = filter.icon || Filter

                  return (
                    <DropdownMenu key={filter.id}>
                      <DropdownMenuTrigger
                        className={cn(
                          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-xs font-semibold shadow-2xs transition-colors outline-none",
                          isFiltered
                            ? "border-primary/30 bg-secondary text-secondary-foreground"
                            : "border-border bg-background text-foreground hover:bg-muted"
                        )}
                      >
                        <FilterIcon className="h-3.5 w-3.5 shrink-0 opacity-70" />
                        <span>{filter.label}</span>
                        {isFiltered && activeOption && (
                          <Badge className="ml-0.5 h-5 rounded-md border-0 bg-primary px-1.5 py-0 text-[10px] font-bold text-primary-foreground">
                            {activeOption.label}
                          </Badge>
                        )}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-56">
                        <DropdownMenuLabel className="text-[11px] font-bold text-slate-400">
                          Filter by {filter.label}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuRadioGroup
                          value={currentVal}
                          onValueChange={(val) =>
                            handleFilterChange(filter.id, val)
                          }
                        >
                          <DropdownMenuRadioItem
                            value="ALL"
                            className="text-xs font-medium"
                          >
                            All {filter.label}
                          </DropdownMenuRadioItem>
                          {filter.options.map((opt) => (
                            <DropdownMenuRadioItem
                              key={opt.value}
                              value={opt.value}
                              className="text-xs font-medium"
                            >
                              {opt.label}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )
                })}

              {/* Date Filter Picker */}
              {dateAccessor && (
                <DateFilterPicker
                  value={dateFilter}
                  onChange={(next) => {
                    setDateFilter(next)
                    setCurrentPage(1)
                  }}
                  placeholder={dateFilterLabel}
                />
              )}

              {/* Reset Filters Action */}
              {hasActiveControls && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetAllFilters}
                  className="h-9 rounded-md px-2.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <RotateCcw className="mr-1 h-3.5 w-3.5" />
                  Reset
                </Button>
              )}
            </div>
          )}

        {/* Tier 3: Active Filter Chips & Results Count */}
        <div
          hidden={compact && !hasActiveControls}
          className="flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-2 sm:flex-row sm:items-center sm:pt-2.5 dark:border-slate-800/80"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {hasActiveControls && (
              <>
                <span className="mr-0.5 text-[11px] font-semibold text-muted-foreground">
                  Filtered by:
                </span>
                {searchQuery.trim().length > 0 && (
                  <Badge
                    variant="secondary"
                    className="gap-1 py-0.5 pr-1 pl-2 text-[10px]"
                  >
                    Query: &quot;{searchQuery}&quot;
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("")
                        setCurrentPage(1)
                      }}
                      className="cursor-pointer hover:text-foreground"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </Badge>
                )}
                {filters.map((f) => {
                  const val = activeFilters[f.id] || "ALL"
                  if (val === "ALL") return null
                  const opt = f.options.find((o) => o.value === val)
                  return (
                    <Badge
                      key={f.id}
                      variant="secondary"
                      className="gap-1 py-0.5 pr-1 pl-2 text-[10px]"
                    >
                      {f.label}: {opt?.label || val}
                      <button
                        type="button"
                        onClick={() => handleFilterChange(f.id, "ALL")}
                        className="cursor-pointer hover:text-foreground"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </Badge>
                  )
                })}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetAllFilters}
                  className="h-6 px-1.5 text-[11px] font-bold text-primary hover:bg-transparent hover:underline"
                >
                  <RotateCcw className="mr-1 h-3 w-3" /> Reset all
                </Button>
              </>
            )}
          </div>

          <span className="shrink-0 self-end text-[11px] font-medium text-muted-foreground sm:self-center">
            Showing{" "}
            <strong className="text-foreground">{filteredData.length}</strong>{" "}
            of <strong>{data.length}</strong> records
          </span>
        </div>
      </div>

      {/* =========================================================================
          DATA DISPLAY: DUAL RESPONSIVE VIEWS
          1. Card Grid Layout (Mobile default or explicit grid mode)
          2. Table View (Desktop default or explicit table mode)
      ========================================================================= */}

      {(list || !compact || narrow || viewMode === "grid") && (
        <div
          className={cn(
            list
              ? "block"
              : cn(
                  compact && narrow ? "" : "p-4 sm:p-5",
                  viewMode === "grid"
                    ? "block"
                    : viewMode === "table"
                      ? "hidden"
                      : "block md:hidden"
                )
          )}
        >
          {paginatedData.length === 0 ? (
            <div className="mx-auto flex max-w-sm flex-col items-center justify-center gap-2 py-10 text-center">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {renderListItem && hasActiveControls
                  ? "No matches"
                  : emptyTitle}
              </p>
              <p className="text-xs leading-relaxed whitespace-normal text-slate-500 dark:text-slate-400">
                {renderListItem && hasActiveControls
                  ? "Try another search or clear the filters."
                  : emptyDescription}
              </p>
              {hasActiveControls ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetAllFilters}
                  className="mt-2 h-8 rounded-md px-3 text-xs font-semibold"
                >
                  <RotateCcw className="mr-1.5 h-3 w-3" />
                  Clear all filters
                </Button>
              ) : (
                emptyAction && <div className="mt-2">{emptyAction}</div>
              )}
            </div>
          ) : (
            <div
              className={
                list
                  ? "student-records divide-y"
                  : compact && narrow
                    ? ""
                    : cn("grid grid-cols-1 gap-4 sm:grid-cols-2", gridClassName)
              }
            >
              {paginatedData.map((row, index) => {
                const serialNumber = (currentPage - 1) * pageSize + index + 1
                if (list && renderListItem)
                  return (
                    <React.Fragment key={keyExtractor(row)}>
                      {renderListItem(row)}
                    </React.Fragment>
                  )
                if (compact && narrow) {
                  const primary = visibleColumns[0]
                  const status = visibleColumns.find(
                    (c) =>
                      c !== primary && (c.mobileSummary || c.id === "status")
                  )
                  const cell = (c: DataTableColumn<T>) =>
                    c.cell ? c.cell(row) : c.accessor?.(row)
                  return (
                    <details key={keyExtractor(row)} data-admin-record>
                      <summary>
                        <div className="min-w-0 flex-1">
                          {primary && cell(primary)}
                        </div>
                        {status &&
                          (status.mobileSummary
                            ? status.mobileSummary(row)
                            : cell(status))}
                        <ChevronDown className="size-4 shrink-0" />
                      </summary>
                      <dl>
                        {visibleColumns
                          .filter(
                            (c) =>
                              c !== primary && (c !== status || c.mobileSummary)
                          )
                          .map((c) => (
                            <div key={c.id}>
                              <dt className="text-xs text-muted-foreground">
                                {c.header}
                              </dt>
                              <dd>{cell(c)}</dd>
                            </div>
                          ))}
                      </dl>
                    </details>
                  )
                }
                if (renderCard) {
                  return (
                    <React.Fragment key={keyExtractor(row)}>
                      {renderCard(row, index, serialNumber)}
                    </React.Fragment>
                  )
                }

                // Automatic fallback card generator from visible columns
                const primaryCol = visibleColumns[0]
                const actionCol = visibleColumns.find(
                  (c) => c.id === "action" || c.id === "actions"
                )
                const otherCols = visibleColumns.filter(
                  (c) => c.id !== primaryCol?.id && c.id !== actionCol?.id
                )

                return (
                  <div
                    key={keyExtractor(row)}
                    className="space-y-3 rounded-md border border-border bg-background p-4 shadow-none"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {showSerialNumber && (
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-slate-100 text-[11px] font-bold text-slate-500 dark:bg-slate-800">
                            #{serialNumber}
                          </span>
                        )}
                        <div>
                          {primaryCol?.cell
                            ? primaryCol.cell(row)
                            : primaryCol?.accessor
                              ? primaryCol.accessor(row)
                              : null}
                        </div>
                      </div>
                    </div>

                    {otherCols.length > 0 && (
                      <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-2 text-xs dark:border-slate-800/80">
                        {otherCols.map((col) => (
                          <div
                            key={col.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                              {col.header}
                            </span>
                            <div className="text-right">
                              {col.cell
                                ? col.cell(row)
                                : col.accessor
                                  ? col.accessor(row)
                                  : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {actionCol && (
                      <div className="flex items-center justify-end border-t border-slate-100 pt-2 dark:border-slate-800/80">
                        {actionCol.cell
                          ? actionCol.cell(row)
                          : actionCol.accessor
                            ? actionCol.accessor(row)
                            : null}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
      {!list && (!compact || (!narrow && viewMode !== "grid")) && (
        <div
          className={cn(
            "overflow-x-auto",
            viewMode === "table"
              ? "block"
              : viewMode === "grid"
                ? "hidden"
                : "hidden md:block"
          )}
        >
          <Table className={tableClassName}>
            <TableHeader className="sticky top-0 z-10">
              <TableRow className="border-b border-border bg-muted/50 hover:bg-muted/70">
                {/* Sr. Column Header matching reference screenshots */}
                {showSerialNumber && (
                  <TableHead className="h-10 w-12 px-3 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    Sr.
                  </TableHead>
                )}
                {visibleColumns.map((col) => {
                  const isSorted = sortColumn === col.id
                  return (
                    <TableHead
                      key={col.id}
                      className={cn(
                        "h-10 px-3.5 text-[11px] font-bold text-slate-500 dark:text-slate-400",
                        col.headerClassName
                      )}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.id)}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 transition-colors select-none hover:text-slate-900 dark:hover:text-slate-100",
                            isSorted &&
                              "font-bold text-primary dark:text-blue-400"
                          )}
                        >
                          <span>{col.header}</span>
                          {isSorted ? (
                            sortDirection === "asc" ? (
                              <ArrowUp className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 opacity-60" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={totalCols}
                    className="h-56 text-center align-middle"
                  >
                    <div className="mx-auto flex max-w-sm flex-col items-center justify-center gap-2 py-8">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {renderListItem && hasActiveControls
                          ? "No matches"
                          : emptyTitle}
                      </p>
                      <p className="text-xs leading-relaxed whitespace-normal text-slate-500 dark:text-slate-400">
                        {renderListItem && hasActiveControls
                          ? "Try another search or clear the filters."
                          : emptyDescription}
                      </p>
                      {hasActiveControls ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={resetAllFilters}
                          className="mt-2 h-8 rounded-md px-3 text-xs font-semibold"
                        >
                          <RotateCcw className="mr-1.5 h-3 w-3" />
                          Clear all filters
                        </Button>
                      ) : (
                        emptyAction && <div className="mt-2">{emptyAction}</div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((row, index) => {
                  const serialNumber = (currentPage - 1) * pageSize + index + 1
                  return (
                    <TableRow
                      key={keyExtractor(row)}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/60 dark:border-slate-800/80 dark:hover:bg-slate-800/40"
                    >
                      {showSerialNumber && (
                        <TableCell className="w-12 px-3 py-2.5 text-center text-xs font-bold text-slate-400 dark:text-slate-500">
                          {serialNumber}
                        </TableCell>
                      )}
                      {visibleColumns.map((col) => (
                        <TableCell
                          key={col.id}
                          className={cn("px-3.5 py-2.5 text-xs", col.className)}
                        >
                          {col.cell
                            ? col.cell(row)
                            : col.accessor
                              ? col.accessor(row)
                              : null}
                        </TableCell>
                      ))}
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* =========================================================================
          GLOBAL PAGINATION FOOTER
      ========================================================================= */}
      {(!renderListItem || totalPages > 1) && (
        <div className="border-t border-border px-4 py-3.5 sm:px-5">
          <GlobalPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={serverPage?.total ?? sortedData.length}
            pageSizeOptions={compact ? [10, 25, 50] : undefined}
            pageSize={pageSize}
            onPageChange={
              serverPage
                ? (page) => serverPage.onChange(page, pageSize)
                : setCurrentPage
            }
            onPageSizeChange={(size) => {
              if (serverPage) return serverPage.onChange(1, size)
              setPageSize(size)
              setCurrentPage(1)
            }}
          />
        </div>
      )}
    </div>
  )
}
