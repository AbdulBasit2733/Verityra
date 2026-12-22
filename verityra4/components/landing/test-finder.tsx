"use client"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { formatStandard } from "@/lib/test-catalog-projection"

export function Choice({
  container,
  label,
  value,
  values,
  onChange,
  labels = {},
  required = false,
}: {
  container?: React.RefObject<HTMLDivElement | null>
  label: string
  value: string
  values: string[]
  onChange: (v: string) => void
  labels?: Record<string, string>
  required?: boolean
}) {
  const choices = Object.fromEntries(
    (required ? values : ["", ...values]).map((v) => [
      v,
      v
        ? labels[v] || (label === "class" ? formatStandard(v) : v)
        : "Any " + label,
    ])
  )
  return (
    <Select
      value={value}
      items={choices}
      onValueChange={(v) => onChange(v || "")}
    >
      <SelectTrigger aria-label={label} className="w-full min-w-0">
        <SelectValue className="min-w-0 truncate" />
      </SelectTrigger>
      <SelectContent container={container} className="min-w-56 rounded-xl">
        {Object.entries(choices).map(([v, name]) => (
          <SelectItem key={v} value={v}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
