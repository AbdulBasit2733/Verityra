# Student verification, 23 December 2026

- pnpm typecheck, pnpm build, ESLint on changed TypeScript files and git diff --check passed.
- pnpm test passed 171 checks. pnpm exec tsx --test tests/student-progress.test.ts passed 5.
- Isolated Chromium checks used compiled CSS, actual React components and fixture records with stubbed navigation and server actions. At 320, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1920 and 2560px, Dashboard, My tests, Results, Downloads, Profile, Purchases, result details and the test workspace used the available width without page overflow. The focused pane kept its rail on wide screens.
- Checked the mobile drawer, command dialog, resource search and file selection across paper/task switches. Also checked test sorting, search reset, pending results, payment details, independent password visibility and invalid file rejection. No file was uploaded.
- The sample account returned 401. Authenticated route navigation, actual private PDFs, live grading, purchases and account changes remain unverified. Run tests/e2e/student-workspace.spec.ts against the confirmed iZONE origin with STUDENT_TEST_EMAIL and STUDENT_TEST_PASSWORD set for a disposable student. Check a pending, under-review and completed attempt, including a zero score, and confirm each role sees the expected marks. Check the admin shell after switching roles.
