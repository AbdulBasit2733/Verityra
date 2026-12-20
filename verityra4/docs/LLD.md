# iZONE UI redesign · Low-level design

[Architecture](HLD.md) · [Component specification](specs/izone-design.md) · [Token source](specs/izone/theme.css)

## Public implementation

The six public pages use components/common/public-shell.tsx, local fonts and the approved scoped theme. The homepage composes components/landing sections. The catalogue, paper library and rankings share components/shared/catalog.tsx with query filters. Both detail routes use components/shared/detail.tsx. Data flows from lib/public-learning-data.ts into serializable public records defined in lib/public-learning.ts.

Set IZONE_PREVIEW=1 in a local server process to render the labelled sample fixtures used for the screenshots. Leave it unset for published database content. Demo offers link to enquiries. Real offers lead to sign-in. Checkout and exam attempts are outside this page set. The callback form prepares email locally. Policy links request documents by email. Replace illustrative faculty and classroom content before release.

## Original reset baseline

| File | Contract |
|---|---|
| app/layout.tsx | Root HTML, language, brand metadata and children. No CSS, providers, scripts or client state. |
| app/placeholder.tsx | Static main and h1. No data fetching, authentication or mutation. |
| app/**/page.tsx | Re-export the placeholder until each screen is rebuilt. Dynamic route folders stay intact. |
| app/admin/layout.tsx and app/student/layout.tsx | Await requireAdmin or requireStudent before returning children. Layout checks do not replace resource checks. |
| app/dashboard/page.tsx | Keep requireAuth and role redirect. |
| lib/test-catalog-projection.ts | Owns TestCatalogItem and catalogue projection. No dependency on a React component. |
| lib/exam-timer.ts | Pure formatTimerDigits helper for duration and overtime. No clock, storage or browser event listeners. |

## Module ownership

Create these modules when the first consuming route is rebuilt.

```text
app/globals.css                     Tailwind entry and approved theme import
app/fonts/                          Local font files with OFL notices
components/ui/                      Button, Input, Select, Dialog, Card, Badge
components/common/                  Public navigation and footer
components/landing/                 Hero and test finder
components/auth/                    Identity forms
components/portal/                  Role-neutral shell and navigation
components/student/<feature>/       Candidate views and client islands
components/admin/<feature>/         Administrator views and client islands
lib/<feature>/                      Server queries, adapters and validation
```

Use next/font/local to expose --jakarta and --dm. Set data-izone on the themed root, including portals. Import the approved theme after Tailwind 4. Use --primary for actions, --heading for text, --input for essential boundaries and --border for decoration. Use the outline variant for the secondary action. Respect reduced motion and preserve visible keyboard focus. Keep board.html and hero.png out of the runtime bundle.

## First vertical slice

| Component | Inputs | Output and responsibility |
|---|---|---|
| HomePage | Published catalogue options | Server composition. Render header, hero, finder and footer in document order. |
| Hero | Heading, description, two destinations, isolated art | Semantic h1 and real links. Use the approved artwork without screenshot text. |
| TestFinder | Allowed classes, exam categories, subjects and current selections | GET /tests with optional class, exam and subject query values. Remove incompatible selections and announce changes. |
| CatalogPage | Awaited searchParams and server-side published records | Validate filter values against available metadata. Build catalogue items once. Render results, retry or clear-filters state. |
| TestCard | Public catalogue item, destination and eligibility label | Present price, duration and subject. Navigate to details. No registration on render. |

Proposed UI contracts, independent of the database model:

```ts
type FinderQuery = Readonly<{ class?: string; exam?: string; subject?: string }>
type Option = Readonly<{ id: string; label: string }>
type LoadState<T> =
  | { kind: "loading" }
  | { kind: "ready"; data: T }
  | { kind: "empty"; filtered: boolean }
  | { kind: "denied" }
  | { kind: "failed"; message: string; retryable: boolean }
```

Use stable IDs in URLs. Parse known keys, reject ambiguous repeated values, and omit unsupported options. Derive visible results from the URL. Do not infer a class or exam from a marketing title. If metadata is absent, provide an unfiltered path. Keep temporary field edits local until submit.

## Protected flows

| Flow | Transition and enforcement |
|---|---|
| Authentication | Idle → pending → redirect or field error. Restore the existing NextAuth session integration before enabling sign-in. Verify return paths on the server. |
| Registration | Details → eligibility check → free registration or payment → confirmed. Refresh state after ambiguous responses before retrying. |
| Checkout | Create order → provider interaction → server verification → confirmed, pending or failed. Load the checkout script only where needed. Preserve webhook reconciliation and immutable audit records. |
| Exam | Ready → writing → upload → submitted → processing → result. Verify ownership and access before fetching content. Enforce three attempts server-side. Compensate only terminal system failures. |
| Evaluation | Poll the authorized submission status endpoint while pending. Stop on completion or unmount. Render only student-safe feedback. |
| Refund | Verify the seven-day policy and forfeiture acknowledgement. Recheck eligibility on submit and preserve audit history. |
| Admin mutation | Load authorized record → edit → validate → confirm → persist → refetch. Reject stale or unauthorized actions without exposing private details. |

Keep existing action schemas, upload validation and API contracts. The scaffold adds no new endpoint or database migration. Every replacement page must re-establish its own data checks before reading protected records. Never rely solely on layout guards.

## Verification and handoff

- Check the count and paths of all page and API files against Git. Confirm no retired component imports or CSS remain in app.
- Run pnpm typecheck, pnpm test, pnpm build and git diff --check. Lint each restored slice.
- Verify responsive layout, keyboard order, dialog focus return, readable errors, reduced motion and no horizontal overflow. Exercise anonymous and cross-role denial before enabling mutations.
- Replace the static export only after the screen has loading, empty, filtered-empty, denied and failure states. Remove app/placeholder.tsx after its final import disappears.

### Reset verification · 20 December 2026

All 40 page paths and eight API handler paths remain. Git reported no changes in app/api, actions, prisma or the dashboard dispatcher. TypeScript, focused ESLint, production build, git diff --check and 169 unit tests passed. Chromium showed the unstyled homepage without overflow at all four target widths. /tests/sample returned 200. Anonymous requests to /admin, /student/dashboard and /dashboard reached /signin. Authenticated browser journeys were not run because the sign-in screen is a placeholder.


## Institute, identity and student pages

Institute pages compose the existing landing sections. The Account form delegates credentials to NextAuth and account changes to actions/auth-actions.ts. StudentLayout checks the session role. StudentPage resolves the persisted account before fetching user-scoped records. Portal receives display fields and filters them locally. The screenshots in docs/screenshots/more use isolated sample data. The temporary capture route is excluded from the application.


## Standalone account access

Each app route passes mode and searchParams to components/auth/auth-screen.tsx. This server component resolves scalar query values and checks provider availability. components/auth/account.tsx owns submission, independent password visibility, confirmation errors, pending feedback and completion states. An absent reset token offers a fresh link. Verification without a token offers resend. The scoped auth.module.css switches to a single column at 760px and respects reduced motion. app/fonts/index.ts is the common font entry point.
