# QA Verification: Hybrid Test Catalog, Series Detail Checkout & Student Subject Tests

## 1. Automated Verification Summary

| Gate | Command | Result |
| --- | --- | --- |
| Modular Unit Tests | `pnpm test` | **PASS** — 16 suites, **166 passed, 0 failed** (`365ms`) |
| TypeScript Check | `pnpm run typecheck` (`tsc --noEmit`) | **PASS** — Exit code `0` |
| ESLint (Touched Modules) | `pnpm exec eslint ...` (19 touched files) | **PASS** — Exit code `0` (`0` errors, `0` warnings) |
| Hallmark CSS Anti-Slop Gate | `git grep -n -E "shadow-(md\|lg\|xl\|2xl)\|rounded-(lg\|xl\|2xl\|3xl)\|transition-all\|backdrop-blur\|tracking-(wider\|widest)"` | **PASS** — `0` matches across touched UI surfaces |
| Whitespace / Diff Check | `git diff --check` | **PASS** — Exit code `0` |
| Production Build | `pnpm run build` (`next build` 16.4.5) | **PASS** — Compiled in `7.9s`, TypeScript `23.3s`, 20/20 static pages + all dynamic routes generated |

## 2. Edge Cases Verified in Unit Tests (`tests/submissions.test.ts` & `tests/hybrid-test-series.test.ts`)
1. **10-Subject Series Expansion:** Buying a 10-subject series expands into all 10 published subject test rows on `/student/tests`, carrying `seriesTitle`, `enrollmentOrigin: "BUNDLE"`, and inheriting admin extra-attempt overrides (`maxAttempts: 4`).
2. **Multi-Subject Individual Purchases & Dirty Row Isolation:** Buying 2 individual subject tests (including a legacy dirty row where both `testId` and `testSeriesId` were set) renders only those 2 rows (`enrollmentOrigin: "SINGLE_TEST"`), never leaking the other 8 siblings in `flattenRegistrationsToSubjectTests` or `hasValidTestRegistration`.
3. **Single-to-Series Upgrade Merge (Order-Independent):** Upgrading from a single subject test (`attemptsUsed: 2`, evaluated score `71/80`, `maxAttempts: 5`) to the full 10-subject series merges into 1 deduplicated row per `test.id` and preserves `attemptsUsed`, evaluated score, and `Math.max(maxAttempts)` even when the bundle registration is newer.
4. **Draft vs Attempted Unpublished Child Tests:** Unattempted draft child tests (`isPublished: false`) inside a series stay hidden on `/student/tests`, whereas previously attempted child tests later unpublished by an admin remain visible so students retain access to their evaluated results.
5. **0-Published-Test Upcoming Bundle:** Renders a clean `isPendingCatalogContainer: true` row (`Tests coming soon`) rather than silently disappearing.
6. **Refunded Lazy Unpaid Orphans:** `filterEligibleStudentRegistrations` drops lazy `payment == null` per-subject registrations when their parent paid bundle is refunded/cancelled while keeping genuinely free test enrollments intact.
7. **`COMPLETED` Registration Status:** `hasValidTestRegistration`, `/student/tests`, `/student/tests/[id]`, and `/student/downloads` include `RegistrationStatus.COMPLETED` alongside `ACTIVE`.
8. **Public Catalog Projection & Format Filter:** Projects bundles and individual subject tests without duplicating 1-test series and computes accurate `All` / `Test Series` / `Single Tests` counts and bundle-vs-individual savings.

## 3. Residual Risk & Manual Smoke Checklist
- **Not Executed Locally:** Live Razorpay checkout modal / webhook roundtrip and live Supabase signed PDF upload against production credentials (verified via transactional/unit tests and static build).
- **Post-Deploy Smoke Check (`https://verityra-fr.vercel.app`):**
  1. Open `/tests` and toggle `All Formats`, `Test Series`, and `Single Tests`.
  2. Open `/tests/[id]` for a multi-subject series and switch between `Individual tests` and `Test series` tabs while checking the sticky price comparison summary.
  3. Sign in as a student with a series purchase and a single-test purchase and verify `/student/tests`, `/student/tests/[id]`, and `/student/downloads`.
