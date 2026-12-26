# Public study page verification

## Test filters

With classic scrollbars enabled, the filter panel's content and visible heights matched at 1366, 1024, 390 and 320px widths. The format menu preserved the page position and returned focus on Escape. The keyboard regression in future-scholar.spec.ts also checks the panel after a filter is applied. Mobile selections apply immediately.

## Initial public page redesign

On 26 December 2026, pnpm test passed 171 of 171 tests. pnpm run typecheck and targeted ESLint checks passed. pnpm run build exited 0 after compilation in 16.2 seconds and TypeScript in 49 seconds.

With PLAYWRIGHT_BASE_URL set to http://localhost:3154, ran the following checks.

```sh
pnpm exec playwright test dropdown-stability.spec.ts public-polish.spec.ts public-refinement.spec.ts:26 public-refinement.spec.ts:45 public-refinement.spec.ts:69 --workers=2 --timeout=60000
pnpm exec playwright test --last-failed --workers=2 --timeout=75000
```

18 cases passed initially. A temporary stylesheet resolution error and slow session hydration affected the first run. After refreshing the stylesheet import and allowing 15 seconds for the guest and signed-in links, all nine remaining cases passed. Role tests use mocked sessions.

Playwright screenshots covered all three pages at 320, 390, 768 and 1366 CSS pixels. Body width matched viewport width in all 12 cases. A separate 320px check confirmed that the three paper actions share a row and the subject ranking switch works.
