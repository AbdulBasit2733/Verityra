# Specification: Hybrid Test Catalog, Series Detail Checkout & Student Subject Tests

## 1. Scope & Problem Statement
I Zone Coaching Classes offers multi-subject **Test Series** bundles (e.g., 5–10 subject tests per series) as well as **Individual Subject Tests**. Prior to this update:
1. `/tests` only rendered `TestSeries` records and ignored standalone/child `Test` records, breaking the Format filter (`All Formats` / `Test Series` / `Single Tests`).
2. `/tests/[id]` rendered a flat checkout box without separate `Individual tests` vs `Test series` comparison tabs or sticky single-vs-bundle price savings breakdown.
3. `/student/tests` and downstream student/payment/download routes suffered from 13 edge cases across multi-subject bundles and individual subject purchases:
   - `TestRegistration` unique constraint collisions (`@@unique([userId, testSeriesId])`) when purchasing a second individual subject test from the same series if `testSeriesId` was populated on single-test rows.
   - Sibling subject test access and file-download leaks when legacy single-test rows carried a non-null `testSeriesId`.
   - Missing `seriesTitle` and `enrollmentOrigin` (`Test series` vs `Individual`) badges on `/student/tests`.
   - Upgrade merge order dependence (buying 1 subject test first, then upgrading to the full 10-subject series) losing attempts or admin extra-attempt overrides (`maxAttempts > 3`).
   - Refunded bundles leaving lazy unpaid per-subject `TestRegistration` rows (`payment: null`) visible on `/student/tests` and `/student/downloads`.
   - Registrations with `RegistrationStatus.COMPLETED` vanishing from `/student/tests`, `/student/tests/[id]`, and `/student/downloads`.
   - Exhausted attempts (`3/3`) rendering a disabled lock button instead of allowing students to open their evaluated rubric breakdown (`View results`).
   - Multi-subject series hub `/student/tests/[seriesId]` exposing a root upload form (`testId: null`) instead of routing students to each subject test workspace.
   - Draft/unpublished child tests inside a bought bundle vs previously attempted tests later unpublished by an admin.
   - Upcoming 0-test bundles and detached standalone tests (`testSeriesId: null`) needing safe guardrails compatible with the non-nullable `Submission.testSeriesId` database/worker contract.

## 2. Functional Requirements
1. **Public Catalog (`/tests`):**
   - Project multi-subject series (`BUNDLE`), single-subject series (`SINGLE`), standalone child subject tests (`SINGLE`), and unlinked standalone tests into a unified catalog without duplicating 1-test series.
   - Display live Format filter counts (`All`, `Test Series`, `Single Tests`) and accurate pricing (`Free` vs `Paid` using parent bundle price for bundle-only child tests).
2. **Series & Subject Detail (`/tests/[id]`):**
   - Render `Individual tests` and `Test series` tabs below the header alongside a sticky checkout comparison card showing individual total, series bundle fee, rupee/percentage savings, and per-item ownership status.
3. **Student Subject Tests (`/student/tests`):**
   - Expand any purchased $N$-subject Test Series into all $N$ published individual subject test rows.
   - Render individually purchased subject tests (1, 2, or more from the same or different series) without leaking unpurchased siblings.
   - Merge overlapping single-test + full-series upgrade registrations by `test.id`, preserving `Math.max(attemptsUsed)` and `Math.max(maxAttempts)` regardless of registration timestamp order.
   - Provide `Test series`, `Subject`, `Enrollment` (`Test series` / `Individual`), `Marks`, and `Attempts` filters.
   - Keep `View results` active when `attemptsUsed >= maxAttempts`.
4. **Isolation & Worker Safety:**
   - Single-test `TestRegistration` rows store `testSeriesId: null`; all bundle queries require `testId: null`.
   - Keep `prisma/schema.prisma` unchanged (`Submission.testSeriesId` remains non-nullable for Hostinger BullMQ worker compatibility); block checkout on unlinked standalone tests (`testSeriesId: null`) and surface `submissionsBlockedReason` if detached post-purchase.
