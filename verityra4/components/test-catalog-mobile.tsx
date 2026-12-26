import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "./ui/sheet"
import { CatalogFilters } from "./test-catalog-desktop"
import type { CatalogState } from "./test-catalog-state"
export function TestCatalogMobile({ state }: { state: CatalogState }) {
  return (
    <Sheet onOpenChange={(open) => (open ? state.begin() : state.cancel())}>
      <SheetTrigger className="min-h-11 rounded-xl border bg-card px-4 font-semibold lg:hidden">
        Filters{state.active > 0 ? " (" + state.active + ")" : ""}
      </SheetTrigger>
      <SheetContent
        aria-describedby={undefined}
        className="public-drawer max-w-sm! overflow-y-auto"
      >
        <SheetTitle className="mb-6">Filter tests</SheetTitle>
        <CatalogFilters state={state} />
        <SheetClose
          onClick={state.apply}
          className="sticky bottom-0 mt-4 min-h-12 w-full rounded-xl bg-primary font-bold text-primary-foreground"
        >
          Apply filters ({state.total})
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}
