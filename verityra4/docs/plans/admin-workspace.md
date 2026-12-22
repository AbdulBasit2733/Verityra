# Admin redesign delivery

- [x] [NEW] tests/e2e/admin-workspace.spec.ts covers width, navigation and mobile rows.
- [x] [MODIFY] app/admin/layout.tsx and [NEW] components/admin/admin-shell.tsx render one outlet with shadcn navigation and command search.
- [x] [NEW] app/admin/admin.css scopes compact controls, portal styling and responsive spacing.
- [x] [MODIFY] components/admin/overview and components/admin/submissions connect trends and grading.
- [x] [MODIFY] components/ui/data-table.tsx offers opt-in compact records and external pagination. Masters and question papers share AdminRecordRow.
- [x] [NEW] components/admin/submissions/admin-review-workspace.tsx puts the protected answer sheet beside the editor.

Run pnpm typecheck, pnpm test, pnpm build and the admin workspace Playwright test. Block rollout for duplicate outlets, lost actions or clipped records. To roll back, revert the admin workspace changes and their UI dependencies together. No database migration is required.
