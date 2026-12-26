# Public QA, 26 December 2026

## Visual comparison

| Page | Original | Updated |
|---|---|---|
| Home desktop | [1440](qa/public-before/home-1440.jpg) | [1440](qa/public-after/home-1440.jpg) |
| Home phone | [390](qa/public-before/home-390.jpg) | [390](qa/public-after/home-390.jpg) |
| Paper discovery | [390](qa/public-before/question-papers-390.jpg) | [390](qa/public-after/question-papers-390.jpg) |
| Tests | [1440](qa/public-before/tests-1440.jpg) | [1440](qa/public-after/tests-1440.jpg) |
| Access | [390](qa/public-before/signin-390.jpg) | [390](qa/public-after/signin-390.jpg) |

[Original captures](qa/public-before) and [updated captures](qa/public-after) cover 15 views. The baseline uses 390 and 1440px. Updated full-page JPEGs cover 320, 375, 390, 430, 768, 1024, 1366, 1440 and 1920px. The additional programmatic checks covered 360, 393, 412, 414, 480, 600, 640, 820, 912, 1280, 1536, 1600 and 2560px. The automated sweep uses reduced motion and eager image decoding for stable captures. Selected screenshots were visually inspected.

Pass one checked layout, filters, typography and original artwork. Pass two checked mobile wrapping, action feedback and clarity of pending content. The overflow sweep flagged recovery and access actions. After correcting them the affected account views passed the repeat sweep. At 200% browser zoom in Chromium with a 1440px window the 711px inner viewport matched document width on home, tests, papers, leaderboard, sign-in and password recovery.

## Verification

- pnpm typecheck, pnpm build, git diff --check and scoped ESLint passed. pnpm test passed 171 tests.
- Playwright public-polish.spec.ts and public-refinement.spec.ts passed 21 checks across desktop Chromium and two mobile WebKit profiles. Coverage includes guest links, simulated student/admin roles, keyboard dismissal, reduced motion, in-page navigation, catalogue empty search, paper filters and layout, FAQ, faculty dialog, invalid callback form and recovery from a missing page. The intentional unknown path returned 404.
- pnpm lint across the entire repository reported 142 errors and 51 warnings outside the changed code. No lint suppressions were added.
- Three unthrottled local production Chromium samples at 390px measured LCP of 488, 204 and 292ms with zero observed CLS. These are short lab samples, not field data. The complete WebP set is 265,958 bytes. The original PNG source is 2,910,065 bytes. These file sizes do not establish network savings against the formerly optimized sprite.
- No real account changes, payment, enrolment, callback dispatch or hosted deployment. Live provider flows, forced service failures, screen reader testing and formal accessibility conformance remain unverified. Existing pending policy items and unavailable business content were not invented.
