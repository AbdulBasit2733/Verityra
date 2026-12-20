import { heading, body } from "@/app/fonts"
import { Shell } from "./shell"
import type { Section } from "@/lib/admin/model"
import "../../../docs/specs/izone/theme.css"
import "./admin.css"
export function Frame({
  name,
  children,
  preview,
}: {
  name: string
  children: React.ReactNode
  preview?: Section
}) {
  return (
    <div
      data-izone=""
      className={heading.variable + " " + body.variable + " adminUI"}
    >
      <Shell name={name} preview={preview}>
        {children}
      </Shell>
    </div>
  )
}
