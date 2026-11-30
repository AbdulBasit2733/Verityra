# Implementation Plan: Hybrid Test Catalog & Student Subject Tests Edge Cases

## 1. Architecture & Data Isolation
- **Single-Test vs Bundle Registration Invariant:**
  - Single-test `TestRegistration` rows (`testId != null`) always persist `testSeriesId: null` across `registerFreeTestAction`, `createRazorpayOrderAction`, and `fulfillCapturedPayment`.
  - Bundle `TestRegistration` rows (`testSeriesId != null`) strictly persist and query `testId: null`, and auto-clean any legacy dirty single-test rows (`testId != null, testSeriesId != null`) inside the fulfillment/registration transaction prior to bundle upsert.
- **Access Control & File Download Gate (`lib/test-access.ts`, `app/api/files/download/route.ts`):**
  - Export `hasValidTestRegistration` allowing `ACTIVE` and `COMPLETED` registrations when free or backed by a `COMPLETED` payment (or active parent bundle for lazy per-subject rows).
  - Require `testId: null` on every `testSeriesId` match in `checkStudentTestAccess`, `getStudentAccessibleTestIds`, and `/api/files/download` so owning 1 subject test never grants access to sibling papers or templates.
- **Refund Cascade (`actions/payment-actions.ts`, `app/api/webhooks/razorpay/route.ts`):**
  - When a bundle payment is refunded, cancel both the bundle registration and any lazy unpaid child-test registrations (`payment: null`) under that series, and filter any historical orphans via `filterEligibleStudentRegistrations`.

## 2. Student Portal Surfaces
- **`/student/tests` (`lib/student-test-display.ts`, `app/student/tests/page.tsx`, `components/student/tests/student-registered-tests-client.tsx`):**
  - Fetch `ACTIVE` and `COMPLETED` registrations with child `tests` (`isPublished`, `isStandalone`, `maxAttempts`), filter via `filterEligibleStudentRegistrations`, and flatten via `flattenRegistrationsToSubjectTests`.
  - Render `seriesTitle`, `enrollmentOrigin` badge (`Test series` vs `Individual`), normalized class/program labels (`formatStandard`), `View results` CTA on exhausted attempts, and `Tests coming soon` badge on 0-published-test upcoming series.
- **`/student/tests/[id]` (`app/student/tests/[id]/page.tsx`, `components/student/workspace/student-workspace-client.tsx`):**
  - Redirect 1-test series IDs directly to the child test workspace so lazy direct-registration submissions merge cleanly.
  - Render a dedicated `Subject Tests (N)` launcher tab on multi-subject series hubs while hiding root `testId: null` booklet uploads.
  - Guard detached standalone tests (`!testSeriesId`) and 0-test upcoming bundles with `submissionsBlockedReason`.
- **`/student/downloads` & `/admin/students`:**
  - Serve individual subject test question papers/templates for single-test buyers and all published child subject papers/templates for bundle buyers; display subject + series titles in admin student registrations.

## 3. Public Catalog & Detail Checkout
- **`/tests` (`lib/test-catalog-projection.ts`, `components/test-catalog-*`):**
  - Project bundles and individual subject tests with live Format filter counts and Hallmark-compliant cards.
- **`/tests/[id]` (`components/test-series-detail-client.tsx`, `components/test-registration-button.tsx`):**
  - Two-tab layout (`Individual tests` and `Test series`) paired with a sticky side-by-side price comparison & Razorpay checkout card.
