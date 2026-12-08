# Landing scroll verification

Date: 2026-12-08

## Root cause and fix

Before the fix, headless Edge showed `.landing-light` with computed `overflow-x: hidden`, `overflow-y: auto` and 16px of overflowing content. The document also scrolled. Replacing the wrapper utility with `overflow-x-clip` computes to `overflow-y: visible`, removing the nested vertical scroller.

## Browser evidence

Playwright against the running `http://localhost:3000/`, headless Microsoft Edge, 900px viewport height. All eight combinations of widths 375, 768, 1024 and 1440px and motion preferences `no-preference` / `reduce` passed:

- Document scrolling element: HTML.
- Landing wrapper computed overflow: `clip` horizontally, `visible` vertically.
- Nested overflowing elements with `overflow-y: auto` or `scroll`: zero.
- Horizontal document overflow: false.
- Wheel input over the page advanced document scroll to 600px.
- Control+End reached the document's maximum scroll position and exposed the footer's bottom.
- Control+Home returned document scroll to zero.

Browser verification script exited 0. No temporary CSS override was used in these post-change checks.

## Code checks

- `pnpm typecheck`: exit 0 (`tsc --noEmit`).
- `pnpm exec eslint app/page.tsx`: exit 0, no lint findings.
- `git diff --check`: exit 0; Git emitted only its LF-to-CRLF working-copy notice.

## Limits

Physical touch gestures and Safari/Firefox were not tested. This is a one-utility CSS correction: no authentication, route configuration or application logic changed. Production build and unit suite were not run. No navigation anchors were modified.
