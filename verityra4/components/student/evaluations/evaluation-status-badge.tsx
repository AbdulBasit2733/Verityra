import { CheckCircle2, Clock3, Info, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const statusConfig: Record<
  string,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  COMPLETED: {
    label: "Evaluated",
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  ADJUSTED: {
    label: "Reviewed",
    icon: CheckCircle2,
    className: "border-blue-200 bg-secondary text-blue-700",
  },
  PENDING: {
    label: "In review",
    icon: Clock3,
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  PROCESSING: {
    label: "Processing",
    icon: Clock3,
    className: "border-blue-200 bg-secondary text-blue-700",
  },
  FAILED: {
    label: "Needs attention",
    icon: XCircle,
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
}

export function EvaluationStatusBadge({ status }: { status: string }) {
  const config = statusConfig[
    status === "REVIEW_REQUIRED" ? "PENDING" : status
  ] || {
    label: status.replaceAll("_", " "),
    icon: Info,
    className: "border-border bg-muted text-muted-foreground",
  }
  const Icon = config.icon
  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-sm text-[11px] font-semibold capitalize ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {config.label}
    </Badge>
  )
}
