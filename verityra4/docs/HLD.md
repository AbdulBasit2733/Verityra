# iZONE UI redesign · High-level design

**Public redesign in progress.** The homepage, test series, question papers, both detail views and leaderboard have responsive screens. Institute and student pages use the shared site shell. The five identity routes use AuthScreen. Student test-taking and evaluation detail routes, access-status pages and administration remain placeholders. The dashboard dispatcher and protected layouts retain their guards.

[Low-level design](LLD.md) · [Approved system](specs/izone-design.md) · [Board](specs/izone/board.html) · [Theme](specs/izone/theme.css)

## Scope and decisions

Keep URLs, server infrastructure, domain contracts and stored data stable. Rebuild the UI in independently testable features. Use the Future Scholar light theme for new surfaces. PublicShell imports the approved theme from the design kit. The former sapphire UI, client hooks, navigation, screen data loaders, providers, loading views and stylesheet have been retired. The old portal and primitive folders have no implementation.

## Target architecture

```mermaid
flowchart TD
  Browser --> Route[App Router server page]
  Route --> Guard[Session and role checks]
  Guard --> Read[Feature query and public projection]
  Read --> View[Role-specific screen]
  View --> UI[Shared primitives and design tokens]
  View --> Island[Interactive client component]
  Island --> Mutation[Existing action or API handler]
  Mutation --> Policy[Reauthorize and validate]
  Policy --> Service[Domain services]
  Read --> Service
  Service --> DB[(Prisma and database)]
  Service --> External[Storage, queue, payments and email]
```

| Area | Route family | Future ownership and constraints |
|---|---|---|
| Discovery | /, /tests, /question-papers, /leaderboard and detail pages | Public server projections, cache only shareable records. Finder selections live in the URL. |
| Identity | /signin, /signup, /verify-email, /forgot-password, /reset-password, /unauthorized, /suspended | Isolated forms and safe return destinations. Keep credentials and verification tokens out of analytics. |
| Routing | /dashboard | Existing authenticated server redirect chooses the appropriate dashboard. |
| Students | /student/* | Account-scoped tests, uploads, results, purchases, downloads and profile. Never serialize evaluator-only fields. |
| Administration | /admin/* | Separate workspace for masters, papers, test series, submissions, students, payments and profile. Verify the role on every protected operation. |
| Integrations | /api/*, actions, lib, worker | Keep handlers and persistence independent of React. Webhooks and worker endpoints continue operating during the reset. |

## Design patterns

- **Server composition.** Pages obtain authorized data and pass compact view models into feature views. Create client boundaries only around forms, filters and interactive widgets.
- **Adapters.** Convert domain records into explicit allowlists at the server boundary. Keep candidate and admin projections separate even if the layout is shared.
- **Composition and variants.** Build focus, validation, sizing and loading behaviour once in shadcn/ui primitives. Compose cards and forms in the consuming feature. Shared shells accept navigation data and children.
- **State machines.** Use explicit transitions for payment, registration and submission. The server remains authoritative after reload, retry and concurrent requests.
- **Incremental replacement.** Replace one page export at a time. Retain guarded layouts. Roll back a failed slice to the placeholder without migrating or deleting data.

## Release sequence for the remaining work

1. Establish local fonts, CSS tokens, accessible controls, status messages and dialog portals. Check the approved board at 375, 768, 1024 and 1440px.
2. Restore identity and role navigation. Verify anonymous, unauthorized, suspended and signed-in flows before exposing protected data.
3. Build the homepage, catalogue, papers and leaderboard. Verify deep links, back navigation and no-result recovery.
4. Restore student registration, checkout, workspace, evaluation, downloads and profile. Verify attempt limits, upload recovery and reconciliation.
5. Restore administration with role-specific tables, forms and review actions. Exercise audit and refund paths in an isolated environment.
6. Remove the placeholder after all routes have passing user journeys. Require a production build and role-based browser tests before release.

The previous browser suites describe the removed interface. Review their selectors and fixtures as each feature returns. A successful scaffold build alone does not demonstrate usable customer journeys.


## Institute, identity and student pages

Institute pages compose the existing landing sections. The Account form delegates credentials to NextAuth and account changes to actions/auth-actions.ts. StudentLayout checks the session role. StudentPage resolves the persisted account before fetching user-scoped records. Portal receives display fields and filters them locally. The screenshots in docs/screenshots/more use isolated sample data. The temporary capture route is excluded from the application.


## Standalone account access

Sign-in, registration, recovery, reset and verification share a standalone AuthScreen. It renders the brand image and form inside a single main landmark. PublicShell is excluded at composition time. Both surfaces reuse the same local fonts and iZONE tokens. The logo provides a route home. Server actions and NextAuth retain ownership of account changes and session management.
