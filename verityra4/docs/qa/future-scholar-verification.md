# Future Scholar verification

## Final checks

| Check | Result |
| --- | --- |
| pnpm build | Passed. Generated 20 of 20 static pages |
| pnpm typecheck | Passed |
| ESLint on changed TypeScript and TSX files | Passed |
| pnpm test | 169 passed, 0 failed |
| git diff --check | Passed |
| Playwright future-scholar.spec.ts on the production build | 9 passed in 47.9 seconds across desktop Chromium and two emulated phone profiles |

[Desktop hero](future-scholar-1440.jpg) and [mobile full page](future-scholar-390.jpg) were captured against the production build.

## Browser checks

The homepage matched viewport width at 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. The finder ended at 791px at 1280 and 832px at 1440. Its labels fit at all seven widths. Keyboard selection, Escape dismissal, reduced motion, dark appearance and scrolling to the footer were checked separately.

The browser suite visited all 13 routes, tested the password toggle, opened both detail pages, selected a subject, switched to mobile, applied pricing in a sheet and exercised search, reset, back and reload. Initial runs exposed the mobile focus boundary and automatic PDF loading. Both were corrected. Tests wait for the catalogue search control after navigation since the loading boundary can appear before the actual results.

The catalogue had 54 entries and zero free matches during inspection. The empty state links to the full catalogue and question papers. No content or pricing was changed.

## Accessibility and interaction

The initial axe-core run found missing names on page-size and password controls, invalid leaderboard descriptions and low contrast in dark paper filters and table controls. The follow-up audit uses axe-core 4.14.1 with WCAG A and AA tags through 2.2, covering desktop light at 1280px and phone light and dark at 375px. All 39 route and viewport checks finished with zero reported violations. These checks apply to the rendered initial state on each route. Automated checks cannot establish complete WCAG conformance.

The public route tests also verify that reset-password visibility can be toggled and that unauthenticated list and account pages do not inject a checkout script.

## Mobile performance

Lighthouse 12.8.2 measured the local production homepage using its default mobile simulation. One baseline run transferred 1,339 KiB, with 59 requests to Razorpay hosts. The production checkout bundle now starts only for signed-in users looking at a paid selection they do not own. The mobile hero is a 23,377 byte AVIF. Both phone and desktop reviews recorded a single artwork request each.

| Metric | Baseline | Final median of three |
| --- | ---: | ---: |
| Performance | 73 | 81 |
| Accessibility | 100 | 100 |
| Best practices | 79 | 100 |
| SEO | 100 | 100 |
| Transferred | 1,339 KiB | 451 KiB |
| Largest contentful paint | 5.0 s | 3.7 s |
| Total blocking time | 360 ms | 350 ms |
| Cumulative layout shift | 0 | 0 |

Performance scores were 75, 81 and 82. The 90 performance and 2.5 s largest contentful paint goals remain open. The next investigation should measure main-thread work from React hydration and the public providers under mobile throttling.

## Limits

No live checkout, account creation, email delivery or authenticated dashboard sessions were exercised. Field performance has not been measured. Hallmark reported no static findings on the homepage URL but its rendered tier lacked puppeteer-core. Playwright supplied the visual checks. The workflow section uses text because no approved anonymised evaluation example was available.
