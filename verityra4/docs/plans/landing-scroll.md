# Landing scroll fix

- [x] Reproduce the nested scroll container using computed overflow and element dimensions.
- [x] [MODIFY] `app/page.tsx`: change `overflow-x-hidden` to `overflow-x-clip`.
- [x] Run TypeScript, focused ESLint and diff checks.
- [x] Verify browser scrolling at 375, 768, 1024 and 1440px with normal and reduced motion; record evidence in `docs/qa/landing-scroll-verification.md`.

Rollback: revert the single utility replacement if document scrolling, clipping or footer access regresses.
