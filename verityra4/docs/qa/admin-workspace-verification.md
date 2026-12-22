# Admin workspace verification

22 December 2026, Chromium against the local Next.js app. The admin test reads local account settings and skips when the account is unavailable.

## Automated checks

- pnpm typecheck passed.
- pnpm test passed all 171 tests in 844ms.
- ESLint passed for the changed TypeScript and TSX files.
- pnpm build exited successfully. Compilation took 11.3s and the production TypeScript check took 25.9s. All 20 static pages generated.
- pnpm exec playwright test tests/e2e/admin-workspace.spec.ts --project="Desktop Chrome" --workers=1 passed in 28.4s. It checks a single main outlet, four metrics, the grading destination, tab content, Ctrl+B, Ctrl+K, drawer navigation, touch size and student row expansion.
- git diff --check passed on the changed admin and shared component files.

## Layout checks

The overview used the full available width at 320, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1536, 1920 and 2560 CSS pixels. The outlet measured 968px at 1024px and 1216px at 1440px.

Separate browser checks covered students, submissions, test series, subject tests, payments, masters, question papers, profile and the three creation forms. The 320px question papers header originally exceeded its outlet by 49px. After shortening the actions and allowing wrapping, measured overflow was 0px. All three overview tabs and expanded phone filters had zero horizontal page overflow at 390px. The test table rendered 25 rows on the laptop layout.

Opening Review required showed two matching records during the check. The review screen rendered two panes at 1440px and 10 expandable answer rows on the first phone page. The checks do not certify PDF rendering across different mobile browsers. No score, profile, publication, deletion or payment changes were submitted.

Screenshots of authenticated pages remain in the local temporary directory as iz-final1440.png, iz-final1280.png, iz-final390.png and iz-table.png. They capture the layout before final spacing adjustments. Table records were masked.
