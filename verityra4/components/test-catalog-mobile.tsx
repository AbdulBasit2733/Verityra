import { CatalogFilters } from "./test-catalog-desktop"
import type { CatalogState } from "./test-catalog-state"

export function TestCatalogMobile({ state }: { state: CatalogState }) {
  return (
    <details className="paper-filters lg:hidden">
      <summary>
        Filters{state.active > 0 ? " (" + state.active + ")" : ""}
      </summary>
      <div className="grid min-w-0 gap-2 pt-3 sm:grid-cols-2">
        <CatalogFilters state={state} />
      </div>
    </details>
  )
}
