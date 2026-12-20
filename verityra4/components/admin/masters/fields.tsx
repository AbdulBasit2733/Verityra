import type { Row } from "@/lib/admin/model"
import * as api from "@/actions/master-actions"
export function MasterFields({ kind, row }: { kind: string; row: Row | null }) {
  return (
    <>
      <label>
        Name
        <input name="name" required maxLength={100} defaultValue={row?.name} />
      </label>
      <label>
        Code
        <input name="code" defaultValue={row?.code} />
      </label>
      {kind === "standards" && (
        <label>
          Sort order
          <input
            type="number"
            min={0}
            name="order"
            defaultValue={row?.order ?? 0}
          />
        </label>
      )}
      <label>
        Description
        <textarea name="description" defaultValue={row?.subtitle} />
      </label>
      <label className="line">
        <input
          type="checkbox"
          name="active"
          defaultChecked={!row || row.status === "Active"}
        />
        Active
      </label>
    </>
  )
}
export function saveMaster(
  kind: string,
  id: string,
  f: FormData,
  remove: boolean
) {
  const data = {
    name: String(f.get("name")).trim(),
    code: String(f.get("code") || "").trim(),
    description: String(f.get("description") || "").trim(),
    isActive: f.has("active"),
    order: Number(f.get("order")),
  }
  const [create, update, del] =
    kind === "boards"
      ? ([
          api.createBoardAction,
          api.updateBoardAction,
          api.deleteBoardAction,
        ] as const)
      : kind === "subjects"
        ? ([
            api.createSubjectAction,
            api.updateSubjectAction,
            api.deleteSubjectAction,
          ] as const)
        : ([
            api.createStandardAction,
            api.updateStandardAction,
            api.deleteStandardAction,
          ] as const)
  return remove ? del(id) : id ? update(id, data) : create(data)
}
